// Updated from realcv_ats_v63.pdf. Original project details and links from https://mshad.github.io/.
export const projects=[
  {
    fallback:1, images:[
      ['project-8.jpg','Island village in the training game'],
      ['project-8a.jpg','Player character'],
      ['project-8b.jpg','Island landscape']
    ],
    name:'Lidl Employee Training Game',role:'Demodern · Lead Developer',
    intro:'Lidl rolled out this browser game to 30,000 employees. Players explore an island and complete story quests.',
    detail:'I led development and built the character physics, camera and renderer. Texture atlases and a mix of baked and dynamic shadows left room in the frame budget for rippling water and moving foliage.',
    tech:['TypeScript','Three.js','Vite','Strapi']
  },
  {
    fallback:3, images:[
      ['project-6.webp','ERGO meeting avatars'],
      ['project-6a.webp','Consultation room in VR'],
      ['project-6b.gif','Avatar responding to facial movements']
    ],
    name:'ERGO VR Experience',role:'Demodern · Lead Developer',
    intro:'A virtual meeting room where an insurance adviser and a customer could speak face to face.',
    detail:'Voice chat connected the participants. Facial and eye tracking on the headset translated expressions into the avatars’ movements.',
    tech:['Unity','Meta Quest Pro','Vivox'],link:'https://www.ergo.com/de/radar-magazin/digitalisierung-und-technologie/2023/beratung-metaverse-virtual-augmented-reality-vr-ar-meetings-demodern-customer-experience'
  },
  {
    fallback:4, images:[
      ['project-7.jpg','Interactive exhibit at the trade fair'],
      ['project-7a.jpg','Positioning system separated into parts'],
      ['project-7b.jpg','Component information on the touchscreen']
    ],
    name:'Physik Instrumente — Trade Fair Installation',role:'Demodern · Lead Developer',
    intro:'A touchscreen exhibit that lets visitors take precision machinery apart without touching a screw.',
    detail:'Each positioning system separates into animated components. Visitors can tap any highlighted part to find out what it does.',
    tech:['TypeScript','Three.js','React','Vite']
  },
  {
    fallback:5, images:[
      ['project-1-opt.jpg','Roland Berger event lobby'],
      ['project-1b-opt.jpg','Digital venue'],
      ['project-1c-opt.jpg','Lights representing participants']
    ],
    name:'Roland Berger — Virtual Event Platform',role:'Demodern · Lead Developer',
    intro:'An online event venue where visitors could see one another moving between sessions as little wisps of light.',
    detail:'I used Three.js and WebSockets to show about 300 partners from 33 countries moving through the first event in real time. The platform won Silver for Digital Live-Experience at the 2021 Deutscher Digital Award.',
    tech:['JavaScript','Three.js','WebSockets','React','Strapi'],link:'https://demodern.de/projekte/roland-berger-virtual-event'
  },
  {
    fallback:6, images:[
      ['project-9.jpg','KNIPEX mobile catalog'],
      ['project-9a.jpg','Guided tool search']
    ],
    name:'KNIPEX App',role:'Demodern · Full-stack Developer',
    intro:'A mobile guide that narrows a catalog of pliers down to the tool that fits a particular job.',
    detail:'I worked across the app and its backend to connect product information to a guided search powered by Zoovu.',
    tech:['React Native','Zoovu','Strapi'],link:'https://apps.apple.com/de/app/knipex/id1611568540'
  },
  {
    fallback:0, images:[
      ['project-2b-opt.jpg','Hamburg port model'],
      ['project-2b.webp','Projection across the model'],
      ['project-2c.webp','Simulated tidal currents']
    ],
    name:'Discovery Dock — Harbor Model',role:'Demodern · Senior Developer',
    intro:'How do you make a tide visible? In Hamburg, live vessel data and projected currents brought a physical model of the harbor to life.',
    detail:'I led development of the port model, combining 4K projection mapping with a GPU simulation of the tide. Discovery Dock won the Best-of-Award at the 2020 Deutscher Digital Award.',
    tech:['Unity','Node.js','MongoDB'],link:'https://www.demodern.de/de/projekte/discovery-dock-museum'
  },
  {
    fallback:7, images:[
      ['project-4a-opt.jpg','RealScan in the browser'],
      ['project-4b-opt.jpg','Scanned object with realistic materials'],
      ['project-4-opt.jpg','Surface inspection with matcap shading']
    ],
    name:'ZEISS RealScan — 3D Web Viewer',role:'Demodern · Lead Developer',
    intro:'A web viewer for inspecting scanned objects under consistent lighting, later adapted for trying on eyewear.',
    detail:'I used physically based rendering and environment lighting to reproduce the materials captured by the RealScan 3D scanner. A separate matcap view makes subtle defects in the scanned surface easier to spot.',
    tech:['JavaScript','PlayCanvas','WebGL'],link:'https://www.zeiss.de/vision-care/weitere-produkte/virtuelle-fassungsanprobe.html'
  },
  {
    fallback:8, images:[
      ['project-3-opt.jpg','NetDirector showroom'],
      ['project-3b-opt.jpg','View from inside the car'],
      ['project-3a-opt.jpg','Vehicle customization']
    ],
    name:'NetDirector® Experience',role:'VisCircle · Lead Developer',
    intro:'A vehicle showroom in a browser. Visitors could open the doors, try the lights and look around from the driver’s seat.',
    detail:'I built a cloud pipeline in Python that assigned materials to vehicle models and prepared them for real-time rendering on the web.',
    tech:['Python','TypeScript','Angular','Blender','WebGL']
  },
  {
    fallback:null, images:[
      ['./assassins-creed-identity.jpg','A hooded assassin duels a guard in a fortress courtyard'],
      ['./assassins-creed-identity-rome.jpg','An assassin dives above Rome with the Colosseum in the distance'],
      ['./assassins-creed-identity-rooftops.webp','Jacopo runs across tiled rooftops toward a mission marker']
    ],
    name:'Assassin’s Creed Identity',role:'Blue Byte · 3D Graphics Programmer',
    intro:'I automated texture atlas generation in Unity to fit detailed levels into the memory available on mobile devices.',
    detail:'I also wrote water and material shaders and built a third-person camera that responds to the environment. The game earned nominations for Best Graphics and Technical Achievement at the 2016 Deutscher Entwicklerpreis.',
    tech:['Unity','C#','Shaders']
  },
  {
    fallback:2, images:[
      ['project-5-opt.jpg','Black Prophecy gameplay'],
      ['project-5a-opt.jpg','Ships in combat'],
      ['project-5b-opt.jpg','Shadows in the game engine']
    ],
    name:'Black Prophecy',role:'Reakktor Media · Graphics Programmer',
    intro:'Space battles put tiny fighters and vast structures in the same frame. Keeping shadows convincing at both scales became part of my job.',
    detail:'I owned the rendering pipeline for the game and its three expansions, adding cascaded shadow maps and optimizing shaders. Black Prophecy earned a Best Graphics nomination at the 2011 Deutscher Entwicklerpreis.',
    tech:['C++','DirectX 9','Gamebryo']
  }
]
export const jobs=[
  ['May 2018 – July 2026','Demodern GmbH','Senior Creative Engineer','Hamburg','Led development of Lidl’s training game and the Discovery Dock port model. Coordinated with clients and mentored developers through pair programming and code reviews.'],
  ['May 2016 – March 2018','VisCircle GmbH','Lead Software Developer','Hannover','Built a reusable JavaScript framework for 3D configurators and a Python cloud pipeline for vehicle visualization. Led two developers and supervised their apprenticeships.'],
  ['June 2015 – May 2016','CSE GmbH','Software Developer','Hannover','Built web and mobile features in Java for DocBee, a platform for tracking and documenting IT services.'],
  ['May 2014 – March 2015','Nukkdogg GmbH','Game Developer','Hannover','Prototyped a first-person shooter in C++ with Unreal Engine and a space shooter.'],
  ['June 2012 – May 2014','Blue Byte GmbH','3D Graphics Programmer','Düsseldorf','Optimized mobile rendering and built shaders and a third-person camera for Assassin’s Creed Identity. Developed the frontend for Your Shape Fitness Evolved 2013 on Wii U.'],
  ['June 2008 – March 2012','Reakktor Media GmbH','3D Graphics Programmer','Hannover','Extended the C++ engine for Black Prophecy and its three expansions. Managed the rendering pipeline, post-processing, shaders and performance optimization.'],
  ['2005 – 2008','Reakktor Media GmbH','Application Development Apprentice','Hannover','Programmed gameplay for Neocron and built Neocron Arcade in C. My final thesis explored volumetric fog rendering in Black Prophecy.']
]
export const skills=[
  ['Languages','TypeScript, JavaScript, C#, C++, C, Python, Java'],
  ['Real-time graphics','Three.js, WebGL, GLSL, HLSL, ShaderLab, DirectX, OpenGL ES'],
  ['Frontend','React, React Native, Next.js, Vite, Angular, HTML, CSS, SCSS'],
  ['Backend','Node.js, Strapi, WebSockets, REST'],
  ['Cloud & delivery','AWS, GCP, Vercel, GitLab CI/CD, Jenkins, Sentry, Unity Cloud Services'],
  ['AI tools','Claude, Codex, OpenAI API, ComfyUI'],
  ['Development environments','Visual Studio, WebStorm, Android Studio'],
  ['Version control','Git, Subversion, Plastic, Perforce']
]
