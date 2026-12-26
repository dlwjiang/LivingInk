import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { koiLayers } from '../koi.js';

const fins=[
  ['M254 140 Q205 118 176 145 Q183 149 189 148 L188 153 Q197 153 199 165 L205 164 Q211 170 224 168Z',[254,141],[[177,144,12],[185,150,9],[195,156,8],[201,163,5],[215,168,5]]],
  ['M307 195 C321 210 342 241 320 282 Q316 270 313 277 Q309 264 304 264 L299 266 Q289 259 286 246 L287 241 284 239 Q286 214 307 195Z',[309,199],[[321,281,-14],[315,276,-9],[311,271,-5],[303,265,-4],[295,260,-4],[286,249,-5]]],
  ['M250 249 Q257 285 239 311 L237 302 231 302 224 277Z',[249,250],[[240,310,-7],[235,302,-3],[229,296,-3],[225,284,0]]],
  ['M190 235 Q146 273 146 309 L153 300 158 304 166 286 181 276Z',[189,236],[[146,307,10],[156,304,7],[163,295,4],[171,287,2]]],
  ['M247 174 Q198 188 181 211 L188 212 179 236 206 224Z',[246,176],[[182,209,6],[185,216,7],[181,234,5],[193,231,3],[201,222,5]]]
];

const spec={relaxCurve:true,center:[256,276],heading:-.78,eye:[337,151],
  spine:spline([[352,116],[300,161],[240,216],[195,287],[194,334],[213,371],[253,407],[303,430]],14),
  tailSpec:{root:[201,358],lobeA:[330,401],lobeB:[298,457],len:134,longSide:1},
  // Procedural ray roots match the layer art; scan polygons remain independent.
  finRoots:[[254,141],[309,199],[249,250],[189,236],[246,176]],
  finTypes:['pecFar','pecNear','pelvic','anal','dorsal'],
  fins:[[[247,145],[[254,142],[217,108],[150,114],[152,182],[216,178]]],
    [[307,206],[[288,220],[315,195],[360,258],[332,308],[274,264]]],
    [[246,257],[[222,268],[251,249],[268,334],[212,340]]],
    [[181,252],[[176,258],[189,272],[140,344],[114,316]]],
    [[229,188],[[252,168],[226,208],[170,236],[156,190]]]]};

LivingInk.registerSubject({
  id:'sumi', name:'Sumi Koi', kind:'fauna', archetype:'spineWave', group:'Swimmers',
  summary:'Charcoal koi swimming with an S-wave spine and trailing veil tail',
  labels:{
    tail:'Veil tail fin', fin0:'Far pectoral fin', fin2:'Pelvic fin',
    fin3:'Anal fin', fin1:'Near pectoral fin', body:'Sumi koi body', fin4:'Dorsal fin'
  },
  spec,
  layers:koiLayers(fins,true)
});
