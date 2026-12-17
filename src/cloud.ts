export type Vec = [number, number, number]
export const { sin, cos, pow, sqrt, abs, exp, PI } = Math
export const tau = PI * 2

export function mix(a: Vec, b: Vec, f: number): Vec {
  f = Math.max(0, Math.min(1, f))
  return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f]
}

// Center, radial sigma, axial extension, opacity, RGB radiance, absorption.
export const stride = 12

export class Cloud {
  private values: number[] = []
  constructor(private seed = 127) {}
  random = () => {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  noise = () => this.random() + this.random() + this.random() - 1.5

  add(p: Vec, size: number, rgb: Vec, alpha: number, absorption = .78, axis: Vec = [0,0,0]) {
    this.values.push(...p, size, ...axis, alpha, rgb[0]/255, rgb[1]/255, rgb[2]/255, absorption)
  }

  // Elongate each Gaussian in the direction of a sampled curve.
  thread(p: Vec, prev: Vec, size: number, rgb: Vec, alpha: number, absorption = .76) {
    this.add(p, size, rgb, alpha, absorption, [
      (p[0]-prev[0])*.57, (p[1]-prev[1])*.57, (p[2]-prev[2])*.57
    ])
  }

  finish() {
    return new Float32Array(this.values)
  }
}
