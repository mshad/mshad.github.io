export const projects=[
  {
    images:[
      ['./project-8.jpg','Island village in the training game'],
      ['./project-8a.jpg','Player character'],
      ['./project-8b.jpg','Island landscape']
    ],
    name:'Employee Training Game',role:'Demodern · Lead Developer',
    intro:'I led the team behind a browser game rolled out to 30,000 employees. Players explore an island and complete story quests.',
    detail:'I built the character physics, camera and renderer, mixing baked and dynamic shadows to leave room for rippling water and swaying foliage.',
    tech:['TypeScript','Three.js','Vite','Strapi']
  },
  {
    images:[
      ['./project-6.webp','ERGO meeting avatars'],
      ['./project-6a.webp','Consultation room in VR'],
      ['./project-6b.gif','Avatar responding to facial movements']
    ],
    name:'ERGO VR Experience',role:'Demodern · Lead Developer',
    intro:'A virtual meeting room where an insurance adviser and a customer could speak face to face.',
    detail:'Voice chat connected the participants. Facial and eye tracking on the headset translated expressions into the avatars’ movements.',
    tech:['Unity','Meta Quest Pro','Vivox'],link:'https://www.ergo.com/de/radar-magazin/digitalisierung-und-technologie/2023/beratung-metaverse-virtual-augmented-reality-vr-ar-meetings-demodern-customer-experience'
  },
  {
    images:[
      ['./project-7.jpg','Interactive exhibit at the trade fair'],
      ['./project-7a.jpg','Positioning system separated into parts'],
      ['./project-7b.jpg','Component information on the touchscreen']
    ],
    name:'Physik Instrumente — Trade Fair Installation',role:'Demodern · Lead Developer',
    intro:'A touchscreen exhibit that lets visitors take precision machinery apart without touching a screw.',
    detail:'Each positioning system separates into animated components. Visitors can tap any highlighted part to find out what it does.',
    tech:['TypeScript','Three.js','React','Vite']
  },
  {
    images:[
      ['./project-1-opt.jpg','Roland Berger event lobby'],
      ['./project-1b-opt.jpg','Digital venue'],
      ['./project-1c-opt.jpg','Lights representing participants']
    ],
    name:'Roland Berger — Virtual Event Platform',role:'Demodern · Lead Developer',
    intro:'I used Three.js and WebSockets to show attendees moving between sessions as wisps of light. About 300 partners from 33 countries attended the first event.',
    detail:'The platform won Silver for Digital Live-Experience at the 2021 Deutscher Digital Award.',
    tech:['JavaScript','Three.js','WebSockets','React','Strapi'],link:'https://demodern.de/projekte/roland-berger-virtual-event'
  },
  {
    images:[
      ['./project-9.jpg','KNIPEX mobile catalog'],
      ['./project-9a.jpg','Guided tool search']
    ],
    name:'KNIPEX App',role:'Demodern · Full-stack Developer',
    intro:'Available in over 25 countries, the KNIPEX app helps people find the right pair of pliers for a job.',
    detail:'I designed the backend, integrated guided product search and managed the build pipelines, releases and production fixes.',
    tech:['React Native','Zoovu','Strapi'],link:'https://apps.apple.com/de/app/knipex/id1611568540',linkLabel:'App Store'
  },
  {
    images:[
      ['./project-2b-opt.jpg','Hamburg port model'],
      ['./project-2b.webp','Projection across the model'],
      ['./project-2c.webp','Simulated tidal currents']
    ],
    name:'Discovery Dock',role:'Demodern · Senior Developer',
    intro:'Visitors could watch ships and tides move across a physical model of Hamburg’s harbor. I led development of the model, combining live vessel data, a GPU simulation of tidal currents and 4K projection mapping.',
    detail:'Discovery Dock won the Best-of-Award at the 2020 Deutscher Digital Award.',
    tech:['Unity','Node.js','MongoDB'],link:'https://www.demodern.de/de/projekte/discovery-dock-museum'
  },
  {
    images:[
      ['./project-4a-opt.jpg','RealScan in the browser'],
      ['./project-4b-opt.jpg','Scanned object with realistic materials'],
      ['./project-4-opt.jpg','Surface inspection with matcap shading']
    ],
    name:'ZEISS RealScan',role:'Demodern · Lead Developer',
    intro:'I built a web viewer that uses physically based rendering to reproduce the materials of scanned objects. A separate shading mode reveals subtle surface defects.',
    detail:'The viewer was later adapted for trying on eyewear.',
    tech:['JavaScript','PlayCanvas','WebGL'],link:'https://www.zeiss.de/vision-care/weitere-produkte/virtuelle-fassungsanprobe.html'
  },
  {
    images:[
      ['./project-3-opt.jpg','NetDirector showroom'],
      ['./project-3b-opt.jpg','View from inside the car'],
      ['./project-3a-opt.jpg','Vehicle customization']
    ],
    name:'NetDirector® Experience',role:'VisCircle · Lead Developer',
    intro:'A vehicle showroom in a browser. Visitors could open the doors, try the lights and look around from the driver’s seat.',
    detail:'I built a cloud pipeline in Python that assigned materials to vehicle models and prepared them for real-time rendering on the web.',
    tech:['Python','TypeScript','Angular','Blender','WebGL']
  },
  {
    images:[
      ['./assassins-creed-identity.jpg','A hooded assassin duels a guard in a fortress courtyard'],
      ['./assassins-creed-identity-rome.jpg','An assassin dives above Rome with the Colosseum in the distance'],
      ['./assassins-creed-identity-rooftops.webp','Jacopo runs across tiled rooftops toward a mission marker']
    ],
    name:'Assassin’s Creed Identity',role:'Blue Byte · 3D Graphics Programmer',
    intro:'I extended Unity to pack textures into atlases automatically. That cut memory use and sped up rendering, making large, detailed levels possible on mobile devices.',
    detail:'The game earned nominations for Best Graphics and Technical Achievement at the 2016 Deutscher Entwicklerpreis.',
    tech:['Unity','C#','Shaders']
  },
  {
    images:[
      ['./project-5-opt.jpg','Black Prophecy gameplay'],
      ['./project-5a-opt.jpg','Ships in combat'],
      ['./project-5b-opt.jpg','Shadows in the game engine']
    ],
    name:'Black Prophecy',role:'Reakktor Media · 3D Graphics Programmer',
    intro:'Space battles put tiny fighters and vast structures in the same frame. Keeping shadows convincing at both scales became part of my job.',
    detail:'I owned the rendering pipeline for the game and its three expansions, adding cascaded shadow maps and optimizing shaders. Black Prophecy earned a Best Graphics nomination at the 2011 Deutscher Entwicklerpreis.',
    tech:['C++','DirectX 9','Gamebryo']
  }
]
export const jobs=[
  ['May 2018 – July 2026','Demodern GmbH','Senior Creative Engineer','Hamburg','Led projects from prototype to launch across web, XR and generative AI. Worked directly with clients on architecture, estimates and technical trade-offs. Introduced reusable Unity and Three.js templates and GitLab CI/CD pipelines, and mentored developers through pairing and code reviews.'],
  ['May 2016 – March 2018','VisCircle GmbH','Lead Software Developer','Hannover','Built a JavaScript framework for 3D product configurators and a cloud pipeline in Python for automotive visualization. Led two developers and trained them through their apprenticeships.'],
  ['June 2015 – May 2016','CSE GmbH','Software Developer','Hannover','Built web and mobile features in Java for DocBee, a platform for tracking and documenting IT services.'],
  ['May 2014 – March 2015','Nukkdogg GmbH','Game Developer','Hannover','Prototyped the space shooter that became EVERSPACE. Also built a first-person shooter prototype in C++ with Unreal Engine.'],
  ['June 2012 – May 2014','Blue Byte GmbH','3D Graphics Programmer','Düsseldorf','Wrote water and material shaders and built a third-person camera that adapts to the environment in Assassin’s Creed Identity. Developed the frontend for Your Shape Fitness Evolved 2013 on Wii U.'],
  ['June 2008 – March 2012','Reakktor Media GmbH','3D Graphics Programmer','Hannover','Developed the C++ engine for Black Prophecy and three expansions. Led work on rendering, post-processing and performance.'],
  ['2005 – 2008','Reakktor Media GmbH','Application Development Apprentice','Hannover','Programmed gameplay for Neocron and built Neocron Arcade in C. My final project explored how to render volumetric fog in Black Prophecy.']
]
export const skills=[
  ['Programming','TypeScript, JavaScript, C#, C++, Python, SQL, Java, PHP, C'],
  ['Applied AI','LLMs, OpenAI API, prompt engineering, image generation, ComfyUI, Stable Diffusion, JupyterLab'],
  ['Frontend & mobile','React, Next.js, React Native, Angular, Vite, HTML, CSS, SCSS'],
  ['Backend & data','Node.js, Strapi, WebSockets, REST, PostgreSQL, MongoDB, ORMs'],
  ['Real-time graphics','Three.js, WebGL, Unity, Unreal Engine, GLSL, HLSL, ShaderLab, DirectX 9, OpenGL'],
  ['XR','OpenXR, Meta XR, MRTK'],
  ['Mathematics','Linear algebra, vector math, computational geometry'],
  ['Cloud & delivery','AWS, GCP, Docker, GitLab CI/CD, Jenkins, Vercel, Unity Cloud Services, Sentry'],
  ['AI-assisted development','Claude Code, Codex, coding agents and automated workflows'],
  ['Version control','Git, Perforce, Plastic, Subversion']
]
