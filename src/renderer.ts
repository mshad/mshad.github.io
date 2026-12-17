import { stride, sin, cos, type Vec } from './cloud.js'
import { drawSoftware } from './software.js'
import { jointCount, skinSoftware } from './swim.js'

export interface View {
  yaw: number
  pitch: number
  cameraX?: number
  cameraY?: number
  zoom: number
  scale: number
  opacity: number
  points: boolean
  pose?: Float32Array
  sortPose?: boolean
}

export interface Camera {
  rotation: number[]
  focal: number
  centerY: number
}

// Three adjacent RGBA texels hold one splat. A row is kept below
// WebGL2's minimum texture size limit, including on mobile.
const perRow=512
const vertex = (indexed:boolean)=>`#version 300 es
${indexed?`layout(location=0) in vec2 indexBinding;
uniform highp sampler2D cloud;`:`
layout(location=0) in vec4 centerSize;
layout(location=1) in vec4 axisOpacity;
layout(location=2) in vec4 colorAbsorption;
layout(location=3) in float bindingIndex;`}
uniform vec2 viewport;
uniform vec2 cameraOffset;
uniform float centerY;
uniform float focal;
uniform mat3 rotation;
uniform float scale;
uniform float opacity;
uniform bool points;
uniform bool animated;
uniform mat4 joints[${jointCount}];
out vec2 uv;
out vec4 color;
void main(){
  ${indexed?`int id=int(indexBinding.x);
  ivec2 at=ivec2((id % ${perRow})*3, id / ${perRow});
  vec4 centerSize=texelFetch(cloud,at,0);
  vec4 axisOpacity=texelFetch(cloud,at+ivec2(1,0),0);
  vec4 colorAbsorption=texelFetch(cloud,at+ivec2(2,0),0);
  float bindingIndex=indexBinding.y;`:''}
  vec3 p = centerSize.xyz;
  vec3 axis = axisOpacity.xyz;
  float radiance = 1.;
  float fade = 0.;
  if(animated){
    int i = int(bindingIndex);
    float f = fract(bindingIndex);
    mat4 skin = joints[i]*(1.-f)+joints[i+1]*f;
    p = (skin*vec4(p,1.)).xyz;
    axis = mat3(skin)*axis;
    radiance = skin[3][3];
    fade = skin[0][3];
  }
  p = rotation*p;
  p.xy -= cameraOffset;
  axis = rotation*axis;
  float depth = max(.2, 4.5-p.z);
  float project = focal / depth;
  vec2 slope = p.xy / depth;
  vec2 pos = project*p.xy;
  // Project the covariance s^2 I + axis * transpose(axis) with the perspective Jacobian.
  vec2 b = project * scale * (axis.xy + slope * axis.z);
  float s = centerSize.w * project * scale;
  mat2 cov = s*s*(mat2(1.) + outerProduct(slope,slope)) + outerProduct(b,b);
  float middle = (cov[0][0]+cov[1][1])*.5;
  float delta = length(vec2(cov[0][0]-middle,cov[0][1]));
  vec2 variance = max(vec2(.0001), vec2(middle+delta, middle-delta));
  float angle = delta < .00001 ? 0. : .5*atan(cov[0][1],cov[0][0]-middle);
  vec2 u = vec2(cos(angle),sin(angle));
  vec2 sigma = sqrt(variance+.20);
  float coverage = sqrt(variance.x*variance.y)/(sigma.x*sigma.y);
  float a = axisOpacity.w * coverage;
  if(points){
    sigma = vec2(max(.52,project*.00135)*scale);
    a = centerSize.w > .009 ? 0. : .88;
  }
  uv = vec2(gl_VertexID%2, gl_VertexID/2)*5.6-2.8;
  vec2 corner = mat2(u,vec2(-u.y,u.x))*(uv*sigma);
  pos.y += centerY - viewport.y*.5;
  gl_Position = vec4((pos+corner)*vec2(2.,-2.)/viewport,0.,1.);
  color = colorAbsorption*min(1.,a*opacity*(1.-fade));
  color.rgb *= radiance;
}`
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec4 color;
out vec4 pixel;
void main(){
  float d = dot(uv,uv);
  if(d > 7.84) discard;
  pixel = color*exp(-.5*d);
}`

export class Renderer {
  private gl: WebGL2RenderingContext | null
  private program?: WebGLProgram
  private canvas: HTMLCanvasElement | OffscreenCanvas
  private data: Float32Array = new Float32Array()
  private ordered = new Float32Array()
  private keys = new Uint16Array()
  private buckets = new Uint32Array(8192)
  private lastView = ''
  private weights?: Float32Array
  private bindings = new Float32Array()
  private deformed = new Float32Array()
  private splatBuffer?: WebGLBuffer
  private bindingBuffer?: WebGLBuffer
  private indices?: Float32Array
  private texture?: WebGLTexture

  constructor(canvas: HTMLCanvasElement | OffscreenCanvas, softwareOnly=false,
    private dynamicRows?: {first:number,end:number}) {
    this.canvas = canvas
    const gl = softwareOnly ? null : canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false }) as WebGL2RenderingContext|null
    this.gl = gl
    if (!gl) return
    const program = gl.createProgram()!
    this.program = program
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex(!!dynamicRows)], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)!)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program)!)
    gl.useProgram(program)
    this.splatBuffer=gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.splatBuffer)
    if(dynamicRows){
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
      gl.vertexAttribDivisor(0,1)
    }else for (let i=0; i<3; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,i*16)
      gl.vertexAttribDivisor(i,1)
    }
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  }

  load(data: Float32Array, weights?: Float32Array) {
    this.data = data
    this.keys = new Uint16Array(data.length/stride)
    if(weights && weights.length!==this.keys.length)throw Error('Missing splat joint bindings')
    this.weights=weights
    this.lastView = ''
    const {gl}=this
    if(gl && this.dynamicRows){
      // Keep geometry resident for animated clouds that need a fresh
      // depth order on every frame. Only the shaded rows will change.
      this.indices=new Float32Array(this.keys.length*2)
      const height=Math.ceil(this.keys.length/perRow)
      const padded=new Float32Array(height*perRow*stride)
      padded.set(data)
      this.texture??=gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D,this.texture)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,perRow*3,height,0,gl.RGBA,gl.FLOAT,padded)
      return
    }
    this.ordered = new Float32Array(data.length)
    if(weights){
      this.bindings=new Float32Array(weights.length)
      if(gl){
        this.bindingBuffer??=gl.createBuffer()!
        gl.bindBuffer(gl.ARRAY_BUFFER,this.bindingBuffer)
        gl.enableVertexAttribArray(3)
        gl.vertexAttribPointer(3,1,gl.FLOAT,false,0,0)
        gl.vertexAttribDivisor(3,1)
      }
    }else this.gl?.disableVertexAttribArray(3)
  }

  // Stable counting sort, far to near. For a turning translucent body,
  // project each joint onto the depth axis before visiting its splats.
  private sort([x,y,z]: Vec, pose?:Float32Array) {
    const { data, ordered, keys, buckets, gl } = this
    const row=pose && new Float32Array(pose.length/4)
    if(row && pose){
      for(let i=0;i<row.length;i++)row[i]=x*pose[i*4]+y*pose[i*4+1]+z*pose[i*4+2]
    }
    buckets.fill(0)
    for (let i=0, j=0; i<data.length; i+=stride,j++) {
      let depth=data[i]*x+data[i+1]*y+data[i+2]*z
      if(row && this.weights){
        const weight=this.weights[j],joint=Math.floor(weight),k=joint*4,f=weight-joint
        const a=data[i]*row[k]+data[i+1]*row[k+1]+data[i+2]*row[k+2]+row[k+3]
        const b=data[i]*row[k+4]+data[i+1]*row[k+5]+data[i+2]*row[k+6]+row[k+7]
        depth=a+f*(b-a)
      }
      const key = Math.min(8191,Math.max(0,4096+depth*2048|0))
      keys[j] = key
      buckets[key]++
    }
    for (let i=0, start=0; i<buckets.length; i++) {
      const n = buckets[i]
      buckets[i] = start
      start += n
    }
    const {indices,dynamicRows,weights}=this
    if(gl && indices && dynamicRows){
      for(let i=0;i<keys.length;i++){
        const out=buckets[keys[i]]++*2
        indices[out]=i
        indices[out+1]=weights?.[i]??0
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,this.splatBuffer!)
      gl.bufferData(gl.ARRAY_BUFFER,indices,gl.STREAM_DRAW)
      // Only the initial texture is padded. Upload a partial last row
      // separately so WebGL never reads past the live splat buffer.
      const first=Math.floor(dynamicRows.first/perRow)
      const end=Math.floor(dynamicRows.end/perRow),tail=dynamicRows.end%perRow
      if(end>first)gl.texSubImage2D(gl.TEXTURE_2D,0,0,first,perRow*3,end-first,gl.RGBA,gl.FLOAT,data,first*perRow*stride)
      if(tail)gl.texSubImage2D(gl.TEXTURE_2D,0,0,end,tail*3,1,gl.RGBA,gl.FLOAT,data,end*perRow*stride)
      return
    }
    for (let i=0; i<keys.length; i++) {
      const out = buckets[keys[i]]++ * stride
      if(this.weights)this.bindings[out/stride]=this.weights[i]
      for (let k=0;k<stride;k++) ordered[out+k] = data[i*stride+k]
    }
    if(gl){
      if(this.weights){
        gl.bindBuffer(gl.ARRAY_BUFFER,this.bindingBuffer!)
        gl.bufferData(gl.ARRAY_BUFFER,this.bindings,gl.STATIC_DRAW)
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,this.splatBuffer!)
      gl.bufferData(gl.ARRAY_BUFFER,ordered,gl.DYNAMIC_DRAW)
    }else if(this.weights){
      if(this.deformed.length!==ordered.length)this.deformed=new Float32Array(ordered.length)
      this.deformed.set(ordered)
    }
  }

  resize() {
    if (!('clientWidth' in this.canvas)) return
    const { clientWidth, clientHeight } = this.canvas
    const ratio = this.gl ? Math.min(2,devicePixelRatio) : Math.min(1,980/Math.max(clientWidth,clientHeight))
    this.canvas.width = Math.round(clientWidth*ratio)
    this.canvas.height = Math.round(clientHeight*ratio)
  }

  draw(view: View, bounds: { width:number, height:number }) {
    const { gl, program } = this
    const { width, height } = this.canvas
    const { yaw, pitch, zoom, scale, points, opacity } = view
    const c = cos(yaw), s = sin(yaw), a = cos(pitch), b = sin(pitch)
    // The articulated profile uses fixed painter's layers. Small banking
    // motions can reuse that order without uploading the cloud every frame.
    const key = view.pose?'profile':yaw+','+pitch
    if (key !== this.lastView || view.sortPose) {
      this.sort(view.pose && !view.sortPose?[0,0,1]:[-s*a,b,c*a],view.sortPose?view.pose:undefined)
      this.lastView = key
    }
    const portrait = width<height
    const size = Math.min(height*(portrait?.84:.94)*bounds.height, width*bounds.width)
    const camera: Camera = {
      rotation: [c,s*b,-s*a, 0,a,b, s,-c*b,c*a],
      focal: 4.5*size*zoom,
      centerY: height*(portrait?.44:.47)
    }
    if (!gl || !program) {
      if(view.pose)skinSoftware(this.ordered,this.deformed,this.bindings,view.pose)
      return drawSoftware(this.canvas,view.pose?this.deformed:this.ordered,camera,view)
    }
    gl.viewport(0,0,width,height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const loc = (name: string) => gl.getUniformLocation(program, name)
    gl.uniformMatrix3fv(loc('rotation'),false,camera.rotation)
    gl.uniform2f(loc('viewport'),width,height)
    gl.uniform2f(loc('cameraOffset'),view.cameraX??0,view.cameraY??0)
    gl.uniform1f(loc('focal'),camera.focal)
    gl.uniform1f(loc('centerY'),camera.centerY)
    gl.uniform1f(loc('scale'),scale)
    gl.uniform1f(loc('opacity'),opacity)
    gl.uniform1i(loc('points'),+points)
    gl.uniform1i(loc('animated'),view.pose?1:0)
    if(view.pose)gl.uniformMatrix4fv(loc('joints[0]'),false,view.pose)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.keys.length)
  }
}

