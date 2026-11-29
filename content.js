'use strict';

const sources = {
  licence: ['SAAQ Class 5 licensing steps', 'https://saaq.gouv.qc.ca/en/drivers-licences/obtaining-licence/passenger-vehicle-class-5'],
  signs: ['Québec regulatory signs', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-signs-and-signals/traffic-signs/regulatory-signs'],
  warnings: ['Québec warning signs', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-signs-and-signals/traffic-signs/warning-signs'],
  red: ['SAAQ right turns on red', 'https://saaq.gouv.qc.ca/en/road-safety/behaviours/turning-right-red-light/basics'],
  intersections: ['Québec intersection rules', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-for-all-vehicles/traffic-rules-intersections/intersection-driving-manoeuvres'],
  sharing: ['SAAQ sharing the road', 'https://saaq.gouv.qc.ca/en/road-safety/modes-transportation/automobile/sharing-road'],
  winter: ['SAAQ winter driving', 'https://saaq.gouv.qc.ca/en/road-safety/behaviours/adapting-driving/winter-driving/'],
  blind: ['SAAQ blind spots', 'https://saaq.gouv.qc.ca/en/road-safety/modes-transportation/automobile/blind-spots'],
  workbook: ['SAAQ in-car practice workbook', 'https://saaq.gouv.qc.ca/blob/saaq/documents/cours-conduite/in-car-session-workbook.pdf'],
  oea: ['SAAQ Observe–Evaluate–Act strategy', 'https://saaq.gouv.qc.ca/en/drivers-licences/driving-course/automobile/module-7-oea-driving-strategy']
};

const stages = [
  ['Learner’s licence', 'Start at age 16 or older. Complete the Phase 1 modules at an SAAQ-recognized school and pass its knowledge test. Apply to the SAAQ and take the vision test. If you are under 18, bring parental or guardian consent.'],
  ['SAAQ knowledge test', 'You can take the SAAQ knowledge test after holding a valid learner’s licence for at least 10 months.'],
  ['SAAQ road test', 'Hold the learner’s licence for at least 12 months, pass the SAAQ knowledge test and successfully complete the recognized driving course.'],
  ['Probationary licence', 'After passing the road test, hold the probationary licence for 24 months. Check the SAAQ for the conditions that apply during this period.'],
  ['Full Class 5 licence', 'After the probationary period, you may obtain the full licence if you meet the SAAQ conditions.']
];

const skills = ['Intersections and turns', 'Lane changes and blind spots', 'Parking and reversing', 'Speed and following distance', 'Sharing the road', 'Low visibility and winter driving'];

const games = [
  {id:'signs', title:'Sign Sprint', type:'Recognition', icon:'signpost', tone:'blue', description:'Recognize Québec signs and choose the action each one calls for.'},
  {id:'decisions', title:'Intersection Lab', type:'Scenarios', icon:'intersection', tone:'peach', description:'Work through right-of-way, crosswalks, red lights, and school buses.'},
  {id:'hazards', title:'Hazard Hunt', type:'Spot the risk', icon:'eye', tone:'mint', description:'Tap the part of the road scene that needs your attention.'},
  {id:'sequence', title:'Road Test Moves', type:'Sequencing', icon:'steps', tone:'lavender', description:'Put observation, mirror checks, and safe decisions in order.'},
  {id:'mock', title:'Mixed Practice Test', type:'12 questions', icon:'list', tone:'blue', description:'Try a shuffled practice test and review every answer at the end.'},
  {id:'learner', title:'Learner Licence Prep', type:'Getting started', icon:'wheel', tone:'mint', description:'Practise foundational road rules and learn how to get your learner’s licence.'}
];

// The first option is the answer. The app shuffles answer choices for each round.
function choice(id, game, prompt, options, reason, source, sign) {
  return {id, game, prompt, options, answer:options[0], reason, source, sign};
}

const questions = [
  choice('stop','signs','What does this sign require?', ['Come to a complete stop','Slow down and keep going if clear','Stop only when cross traffic is visible'], 'ARRÊT requires a full stop. Check for other road users before continuing.', 'signs','stop'),
  choice('yield','signs','What should you do at this sign?', ['Give priority to traffic on the road you are entering','Assume you always have priority','Treat it as a suggested speed limit'], 'Slow down, check priority traffic and stop if needed to yield.', 'signs','yield'),
  choice('speed','signs','What does this sign indicate?', ['A maximum of 50 km/h in suitable conditions','A minimum of 50 km/h in all conditions','A suggested speed of 50 km/h'], 'The posted maximum applies under favourable conditions. Choose a lower speed when conditions require it.', 'signs','speed'),
  choice('crosswalk','signs','A pedestrian begins entering this marked crossing. What do you do?', ['Stop and let the pedestrian cross','Continue if the pedestrian is in the other lane','Honk and keep moving'], 'At this uncontrolled crossing, stop to allow the pedestrian entering it to cross.', 'signs','crosswalk'),
  choice('red-sign','signs','What restriction does this sign show?', ['No right turn while the light is red','Right turns only','No right turn under any signal'], 'At this intersection, wait for a signal that permits your right turn, then yield as required.', 'red','no-right'),

  choice('montreal','decisions','You are on the island of Montréal at a red light. You want to turn right. What do you do?', ['Wait for a signal that permits the turn','Turn right after stopping if the way is clear','Turn whenever there is no posted restriction'], 'Right turns on red are prohibited across the island of Montréal.', 'red'),
  choice('turn-red','decisions','Outside the island of Montréal, a right turn on red is permitted. What comes first?', ['Stop fully and yield before turning when safe','Slow down and turn through the red','Turn while a pedestrian starts crossing'], 'Stop fully and yield to people and vehicles with priority. Turning on red is optional.', 'red'),
  choice('four-way','decisions','At an all-way stop, the car across from you stopped before you arrived. Who goes first?', ['The other car','You, if you are going straight','Whoever signals first'], 'Yield to any vehicle that reached the all-way stop before you.', 'intersections'),
  choice('bus','decisions','A school bus ahead has flashing red lights. You are on the same undivided road. What do you do?', ['Stop at least 5 metres from the bus','Pass slowly in the opposite lane','Stop only if children are visible'], 'Stop at least 5 metres away and wait until the flashing lights and stop sign are off and it is safe to proceed.', 'sharing'),
  choice('cyclist','decisions','You want to turn right and a cyclist is moving straight through the intersection on your right. What do you do?', ['Wait and let the cyclist proceed','Turn first if your signal was on early','Pass the cyclist and immediately turn'], 'Check mirrors and blind spots, and yield before crossing the cyclist’s path.', 'sharing'),

  choice('school','licence','Which evaluation comes before applying for a learner’s licence?', ['The Phase 1 evaluation at your driving school','The SAAQ road test','The SAAQ knowledge test taken at 10 months'], 'Complete Phase 1 and pass the driving school’s evaluation before you apply for the learner’s licence.', 'licence'),
  choice('knowledge','licence','How long must you hold a valid learner’s licence before the SAAQ knowledge test?', ['At least 10 months','At least 6 months','At least 24 months'], 'The minimum is 10 months on the date of the SAAQ knowledge test.', 'licence'),
  choice('road','licence','You passed the knowledge test and completed the driving course. What is the minimum learner’s licence period before the road test?', ['12 months','10 months','6 months'], 'The learner’s licence must have been held for at least 12 months on the road-test date.', 'licence'),
  choice('accompany','licence','Which person can accompany you as a learner in a Class 5 car outside a lesson?', ['A fully licensed Québec Class 5 driver with at least two years of experience who can advise you','Any passenger over 18','A friend who holds only a learner’s licence'], 'Your accompanying driver must meet SAAQ licence and experience requirements and sit next to you.', 'licence'),
  choice('curfew','licence','When must a Québec Class 5 learner stay off the road?', ['From midnight to 5 a.m.','From 9 p.m. to midnight','Only during rush hour'], 'The learner’s licence prohibits driving between midnight and 5 a.m.', 'licence'),
  choice('probation','licence','How long is the probationary period on the standard Class 5 path?', ['24 months','10 months','12 months'], 'The probationary licence stage lasts 24 months on the standard licensing path.', 'licence'),
  choice('snow','conditions','The road is snowy and visibility has dropped. How should you adapt?', ['Slow down and leave more space','Stay at the speed limit and follow closely','Brake harder at each turn'], 'Lower speed and a larger space cushion give you more time and distance to react.', 'winter'),
  choice('clear-roof','conditions','What should you do before leaving after a snowfall?', ['Clear snow and ice from the whole vehicle','Clear only a patch on the windshield','Clear only the driver-side window'], 'Clear the entire vehicle so you can see and so snow or ice cannot dislodge onto others.', 'winter'),
  choice('blind','conditions','Your mirror looks clear before a lane change. What else should you verify?', ['The blind spot on the side you want to enter','Only the speedometer','Only the centre mirror a second time'], 'A shoulder check helps confirm the space outside the mirrors is clear.', 'blind')
];

const sequences = [
  {id:'oea',prompt:'A ball rolls into the street. Build the Observe–Evaluate–Act sequence.', steps:['Notice the ball entering the roadway','Consider that a child could follow it','Slow down and be ready to stop'], reason:'Scanning, anticipating, and responding give you time to manage a developing hazard.', source:'oea'},
  {id:'lane',prompt:'Your signal is on and you are preparing for a lane change. Put these remaining actions in order.', steps:['Check the mirrors for nearby traffic','Check the relevant blind spot just before moving','Move smoothly only when the lane is clear'], reason:'Mirrors and a shoulder check cover different areas. Move only when you have a safe gap.', source:'workbook'},
  {id:'ice',prompt:'You see a shaded, shiny stretch ahead in winter. Order your response.', steps:['Spot the shiny surface ahead','Assess the possibility of ice','Ease off early and leave a larger gap'], reason:'Treat possible ice as reduced grip. Adapt speed and space smoothly before reaching it.', source:'winter'},
  {id:'prepare',prompt:'Order this pre-drive setup before you pull away.', steps:['Adjust the seat so you can comfortably reach the controls','Adjust the mirrors from your driving position','Check the surroundings before moving'], reason:'A stable seating position helps you set the mirrors properly. Check around the vehicle before moving.', source:'workbook'}
];

const hazards = [
  {id:'hidden-ped', prompt:'A pedestrian is about to enter the crossing. Tap the hazard to watch first.', items:[['pedestrian','Pedestrian stepping toward the crosswalk','27%','54%'],['parked','Parked car','76%','66%'],['cone','Cone on the sidewalk','73%','21%']], reason:'Watch the pedestrian and prepare to stop so they can cross.', source:'signs'},
  {id:'bike-turn', prompt:'You plan to turn right. Tap the road user whose path you would cross.', items:[['bike','Cyclist travelling straight on your right','66%','68%'],['parked','Parked car across the street','28%','22%'],['cone','Cone by the far sidewalk','75%','28%']], reason:'Check to your right and wait for the cyclist to clear your turn.', source:'sharing'},
  {id:'school-bus', prompt:'You are travelling on an undivided road. Tap the vehicle that requires you to stop.', items:[['bus','School bus with flashing red lights','34%','43%'],['parked','Parked car','73%','68%'],['cone','Cone beside the road','69%','22%']], reason:'A school bus with flashing red lights requires a stop at least 5 metres away.', source:'sharing'},
  {id:'door', prompt:'You are about to pass parked vehicles. Tap the developing hazard.', items:[['door','Parked car door opening into your path','68%','66%'],['cone','Cone far from your lane','25%','26%'],['parked','Parked car on the opposite side','28%','43%']], reason:'An opening door can enter your path quickly. Slow down and leave a safe margin when you can.', source:'oea'}
];
