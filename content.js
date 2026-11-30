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

Object.assign(sources, {
  handbook: ['SAAQ Driver’s Handbook', 'https://saaq.gouv.qc.ca/blob/saaq/documents/publications/drivers-handbook.pdf'],
  driving: ['SAAQ Driving a Passenger Vehicle', 'https://saaq.gouv.qc.ca/blob/saaq/documents/publications/driving-passenger-vehicle.pdf'],
  exam: ['SAAQ knowledge test and passing requirements', 'https://saaq.gouv.qc.ca/en/drivers-licences/obtaining-licence/passenger-vehicle-class-5/knowledge-test'],
  illustrations: ['SAAQ guide to knowledge test illustrations', 'https://saaq.gouv.qc.ca/blob/saaq/documents/publications/illustrated-knowledge-test-guide.pdf'],
  course: ['SAAQ automobile course modules', 'https://saaq.gouv.qc.ca/en/drivers-licences/driving-course/automobile'],
  distraction: ['SAAQ electronic device rules', 'https://saaq.gouv.qc.ca/en/road-safety/behaviours/distractions/electronic-devices'],
  markings: ['Québec pavement markings', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-signs-and-signals/pavement-markings'],
  school: ['Québec school zone signs', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-signs-and-signals/traffic-signs/school-zone'],
  speed: ['Québec speed limits', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-for-all-vehicles/speed-limit'],
  passing: ['Québec passing rules', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-for-all-vehicles/rules-safety-tips-driving-traffic-lanes/passing-vehicle'],
  circle: ['Québec roundabout rules', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-for-all-vehicles/traffic-rules-intersections/traffic-circles'],
  emergency: ['Québec emergency vehicles', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-various-transportation-modes/traffic-rules-for-emergency-vehicles'],
  moveover: ['Québec Move-Over Law', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-for-all-vehicles/rules-safety-tips-driving-traffic-lanes/move-over-law'],
  stopping: ['Québec stopping and parking restrictions', 'https://www.quebec.ca/en/transports/traffic-road-safety/traffic-rules-tips-for-all-vehicles/stopping-vehicle-public-road'],
  quiz: ['Official SAAQ road safety quiz', 'https://testdeconnaissances.saaq.gouv.qc.ca/']
});

const sections = [
  {id:'rules', label:'Highway Safety Code', game:'decisions', source:'handbook'},
  {id:'signs', label:'Signs, signals and markings', game:'signs', source:'signs'},
  {id:'skills', label:'Driving behaviours and techniques', game:'skills', source:'driving'}
];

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
  {id:'skills', title:'Driving Skills', type:'Scenarios', icon:'wheel', tone:'lavender', description:'Practise vehicle control, hazard prevention, and driving in difficult conditions.'},
  {id:'mock', title:'Mixed Practice Test', type:'24 questions', icon:'list', tone:'blue', description:'Practise all three SAAQ knowledge-test sections and see which ones need more work.'},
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

// Each original study item has one answer, two distractors and a source for review.
const studyItems = {
  signs: [
    ['flash-red','intersections','A traffic signal is flashing red. What does it require?', 'Stop fully and yield before proceeding when safe','Slow down and continue without stopping','Wait until the light turns green','Treat a flashing red signal as a stop sign.','flash-red'],
    ['flash-amber','handbook','A traffic signal is flashing yellow. What does it mean?', 'Proceed with caution','Come to a full stop every time','The road is closed to all traffic','A flashing yellow signal warns you to approach and proceed cautiously.','flash-amber'],
    ['steady-amber','intersections','The light changes to steady yellow as you approach. What should you do?', 'Stop before the intersection if you can do so safely','Accelerate to beat the red','Stop in the middle of the intersection','Stop on yellow unless you are too close to stop safely.','steady-amber'],
    ['green-blocked','intersections','Your light is green, but traffic leaves no room beyond the intersection. What should you do?', 'Wait until there is room to clear it','Enter and wait in the intersection','Use the crosswalk as waiting space','Wait before entering so you do not block the intersection.','steady-green'],
    ['rail-lights','handbook','The red signals at a railway crossing are flashing. What action is required?', 'Stop clear of the tracks and wait until it is safe and the signals allow you to proceed','Proceed if you can see no train','Drive around the barrier if it is still moving','Obey the crossing signals and keep all tracks clear.','rail-lights'],
    ['roadwork-colour','handbook','What does an orange diamond-shaped sign usually warn about?', 'Road work or a temporary work-zone condition','Tourist services','A permanent minimum speed','Orange work-zone signs warn of temporary conditions or changes in traffic.','work'],
    ['yellow-warning','warnings','A yellow diamond shows a sharp bend to the right. What is it telling you?', 'A right-hand curve is ahead','A right turn is compulsory at the next intersection','Only the right lane is open','A warning sign describes the road ahead. Reduce speed as needed before the curve.','curve'],
    ['no-entry','handbook','What does this red disc with a horizontal white bar mean?', 'Do not enter from this direction','Stop, then continue straight','This lane is reserved for buses','The sign prohibits entering from the approach where it faces you.','no-entry'],
    ['slow-vehicle','passing','What does this triangle on the back of a vehicle tell you?', 'The vehicle is slow-moving','The vehicle is carrying dangerous goods','The vehicle will stop at the next crossing','Allow for a large speed difference and pass only if you can do so safely.','slow'],
    ['broken-white','markings','A single broken white line separates two lanes travelling the same way. May you cross it?', 'Yes, when the movement is legal and safe','No, it is always a barrier','Yes, without checking the adjacent lane','A broken line can be crossed. Signal and check traffic and your blind spot before moving.','dashed-white'],
    ['yellow-centre','markings','What do yellow centre lines usually separate?', 'Traffic moving in opposite directions','Two lanes travelling in the same direction','Only lanes reserved for buses','A yellow centre line normally marks the division between opposing flows.','solid-yellow'],
    ['double-solid','markings','Two solid yellow lines divide the road. May you cross them to pass an ordinary car?', 'No','Yes, whenever there is no oncoming traffic','Yes, if you signal and honk','The crossing exceptions do not allow an ordinary pass of another passenger car.','double-yellow'],
    ['bike-box','markings','What is the green box between the vehicle stop line and the crosswalk for?', 'Cyclists waiting at the signal','Cars waiting to turn right','Temporary stopping for deliveries','The green bike box reserves that space for cyclists. Stop behind the vehicle stop line.','bike-box'],
    ['yellow-crossing','markings','At an uncontrolled crossing, what do yellow blocks across the road identify?', 'A pedestrian crosswalk','An area for vehicles to turn around','An acceleration lane','Québec uses yellow blocks at crosswalks without a stop sign or traffic lights.'],
    ['stop-line','markings','The intersection has a white stop line. Where should your car stop for a red signal?', 'Before the stop line','On the line with the hood beyond it','Past the crosswalk','The line identifies the point before which your vehicle should stop.'],
    ['school-tab','school','A lower school-zone speed has days and hours posted below it. When does the lower limit apply?', 'During the times the sign specifies','Only when a crossing guard is visible','Only while a school bus is present','Read the accompanying sign for the days, hours and dates when the limit is in force.'],
    ['school-warning','school','What does the yellow-green school sign showing children warn you about?', 'A school zone or nearby school crossing','A playground where cars have priority','A pedestrian-only street with no vehicle access','Slow down as conditions require and watch for children around the school.'],
    ['advisory-limit','speed','An exit ramp has a yellow recommended speed sign. What is that number?', 'An advisory speed for negotiating the ramp safely in suitable conditions','A minimum speed you must maintain','A standard white regulatory maximum-speed limit','An advisory speed helps you plan for the curve. Conditions can call for a slower speed.'],
    ['lane-control','handbook','A red X is lit above the lane you want to use. What does it mean?', 'That lane is closed to traffic in your direction','Enter only to pass','Only trucks must stay out','A red X indicates you must stay out of the lane beneath it.','red-x'],
    ['stop-ahead','warnings','Amber beacons flash on a “Préparez-vous à arrêter” sign showing traffic signals. What are they warning of?', 'A signal ahead is about to turn red','School-zone restrictions have ended','A railway barrier is broken','Prepare to stop because the traffic signals ahead are changing to red.'],
    ['circle-yield','circle','Which sign reminds you to give priority before entering a roundabout?', 'An inverted yield triangle','A white maximum-speed sign','A one-way sign at the exit','The yield sign reminds entering traffic to give priority to people already in the roundabout.'],
    ['construction-flag','handbook','A flagperson signals you to stop in a work zone while the lane ahead looks clear. What do you do?', 'Stop as directed','Drive through slowly','Wait only if another driver stops too','Follow the flagperson’s directions through the work zone.']
  ],
  decisions: [
    ['equal-stop','intersections','Two cars arrive at an all-way stop at the same time. The other car is on your right. Who has priority?', 'The car on your right','The car on your left','The first driver to sound the horn','At simultaneous arrival, yield to the vehicle on your right.'],
    ['left-oncoming','intersections','You have a steady green light and want to turn left. An oncoming car is going straight. What do you do?', 'Yield to the oncoming car before turning','Turn first because the light is green','Turn while the car approaches and rely on it to slow','A permissive green does not give your left turn priority over oncoming traffic.'],
    ['stop-no-line','intersections','A stop sign has no stop line or crosswalk. Where do you stop?', 'Before entering the intersection','Beside the centre of the intersection','After the intersection','Stop before entering when the usual line and crosswalk are absent.'],
    ['round-enter','circle','At a roundabout entrance, which traffic do you yield to?', 'Road users already in the circle','Only vehicles entering behind you','Nobody if you intend to take the first exit','Slow down and yield to users who are already circulating.'],
    ['round-exit','circle','Which signal do you use before leaving a roundabout?', 'The right turn signal','The left turn signal','The hazard lights','A right turn signal tells other road users you intend to take the exit.'],
    ['emergency-approach','emergency','An ambulance with its flashing lights and siren is approaching from behind. What do you do?', 'Yield, move aside safely and stop if necessary','Speed up to stay ahead','Stop abruptly in your travel lane without checking','Clear a path as safely as the road and surrounding traffic allow.'],
    ['move-over','moveover','A tow truck is stopped on the shoulder with warning lights on. How should you pass?', 'Slow down and leave a clear lane or as much safe space as required','Maintain speed if it is on the shoulder','Move over suddenly even if the adjacent lane is occupied','Apply the Move-Over Law: reduce speed and move away when it can be done safely.'],
    ['cycle-city','passing','On a 50 km/h road, what lateral distance must you give a cyclist riding in the roadway when passing safely?', 'At least 1 metre','At least 0.5 metre','Only the width of your side mirror','In zones of 50 km/h or less, the minimum is 1 metre. Slow down before passing.'],
    ['cycle-rural','passing','On a 70 km/h road, what lateral distance must you give a cyclist on the roadway when passing safely?', 'At least 1.5 metres','At least 1 metre','At least 0.5 metre','Above 50 km/h, leave at least 1.5 metres and pass only when safe.'],
    ['cycle-wait','passing','An oncoming car means you cannot leave enough room to pass a cyclist. What should you do?', 'Slow down and stay behind the cyclist until you can pass safely','Squeeze between the cyclist and the oncoming car','Tell the cyclist to ride onto the shoulder','Wait for enough room to meet the passing distance safely.'],
    ['being-passed','passing','Another car is passing you. What should you do?', 'Avoid accelerating and give the driver room to return safely','Speed up to shorten the passing time','Drift toward the centre line','Maintain a predictable path and do not speed up while being passed.'],
    ['pass-right','passing','The car ahead is turning left. Can you use the shoulder to pass it on the right?', 'No, the exception applies only when you can pass without using the shoulder','Yes, as long as you drive slowly','Yes, if the shoulder is paved','Passing a left-turning vehicle on the right does not permit using the shoulder.'],
    ['hydrant','stopping','May you park two metres from a fire hydrant on a public road?', 'No, you must stay at least 3 metres away','Yes, if your hazard lights are on','Yes, if you are inside the car','Leave at least 3 metres around a fire hydrant where the rule applies.'],
    ['crosswalk-stop','stopping','You are waiting to pick someone up. Can you stop on a marked crosswalk?', 'No, keep the marked crossing clear','Yes, if the stop will be brief','Yes, provided your flashers are on','A crosswalk must stay available and visible to people who need to use it.'],
    ['snow-tire-period','winter','When are winter tires normally required for a Québec-registered passenger car?', 'December 1 through March 15, inclusive','November 1 through April 1','Only when snow is forecast','The usual legal period is December 1 to March 15 inclusive. Specific exemptions exist.'],
    ['learner-alcohol','licence','What alcohol rule applies to a Québec Class 5 learner?', 'Zero alcohol when driving','One drink is allowed if the supervisor agrees','The rule applies only after dark','Learner’s licence holders are subject to the zero-alcohol rule.'],
    ['phone-red','distraction','While stopped at a red light, may you pick up your phone to answer a text?', 'No, you are still driving for the purposes of the rule','Yes, until your light turns green','Yes, if you keep one hand on the wheel','Wait until lawfully parked in a safe place before using a handheld phone.'],
    ['all-belts','handbook','A passenger tells you a short ride does not require a seat belt. What is the safe and lawful response?', 'Have everyone buckle up before moving','Skip belts below 30 km/h','Only the driver needs a belt on short trips','Seat belts apply to every trip. Children must use the appropriate restraint where required.'],
    ['right-lane','handbook','On an autoroute with clear right lanes, which lane is normally used for ordinary travel?', 'A right-hand lane','The far left lane at all times','The paved shoulder','Keep right where the rule applies, and use the left lane for lawful passing and other permitted manoeuvres.'],
    ['blocked-rails','handbook','Your light is green, but traffic ahead would leave you stopped on railway tracks. What do you do?', 'Wait before the tracks until you can clear them completely','Enter because the traffic light is green','Follow the vehicle ahead closely onto the tracks','Never enter a railway crossing when there is insufficient room beyond the tracks.'],
    ['safety-margins','speed','The posted maximum is 90 km/h but fog severely reduces visibility. What speed should you choose?', 'A lower speed that lets you react safely within the visible distance','Exactly 90 km/h','As close as possible to the vehicle in front','The posted maximum does not make that speed safe in poor conditions.'],
    ['red-right-sign','red','Outside Montréal Island, there is a posted no-right-on-red sign at this intersection. May you turn right after stopping?', 'No, wait for a signal that allows the turn','Yes, if nobody is crossing','Yes, if the car behind you honks','A posted restriction prohibits the turn during the period indicated.']
  ],
  conditions: [
    ['following-gap','driving','Which driver has left the safer space cushion on a wet road?', 'The driver who increased the following gap','The driver who follows brake lights very closely','The driver who keeps a dry-road gap regardless of speed','More space gives you time to see hazards and brake on a slippery surface.'],
    ['ramp-merge','driving','On an entrance ramp, how should you merge into highway traffic?', 'Use the acceleration lane to adjust speed and merge into a safe gap','Enter immediately at a fixed low speed','Assume traffic on the highway must stop for you','Scan early, signal, check the blind spot and match traffic speed as conditions and the limit allow.'],
    ['exit-missed','driving','You have passed your highway exit. What should you do?', 'Continue to the next exit','Reverse on the shoulder','Make a U-turn through the median','Continue forward to a legal exit. Never reverse or cross the median to recover a missed exit.'],
    ['ramp-exit','driving','When it is safe to do so, where should you reduce speed for a highway exit?', 'In the deceleration lane after entering it','By braking hard in the through lane well before the ramp','After reaching the tightest part of the curve','Signal your exit, enter the deceleration lane and reduce speed enough for the ramp.'],
    ['blind-truck','sharing','You are travelling beside a large truck and cannot see the driver in its side mirror. What should you assume?', 'The driver may not be able to see you','The driver can always see vehicles beside the truck','Your horn gives you priority','Avoid lingering in the truck’s blind spot and allow extra room.'],
    ['truck-turn','sharing','A truck ahead signals right and swings slightly left before the turn. What should you do?', 'Stay back and give it room to finish the turn','Pass on its right before it turns','Use the space beside the trailer to pull forward','Long vehicles need room for wide turns, and their trailers can cut inward.'],
    ['drowsiness','driving','Your eyelids are heavy and you keep drifting toward the lane markings. What should you do?', 'Stop somewhere safe and rest or change to a rested driver','Open the window and continue at the same speed','Turn up the music and keep driving','These are signs of fatigue. Stop driving before it worsens.'],
    ['distract-nav','course','You need to enter a new navigation destination. What is the safest option?', 'Have a passenger handle it or stop legally in a safe place first','Type it while moving slowly','Hold the phone lower so you can glance down quickly','Set directions before driving or stop in a suitable location to change them.'],
    ['black-ice','winter','Which location deserves extra caution on a cold, damp morning?', 'A bridge deck or shaded patch','Only a road covered by fresh snow','Only a street with a steep uphill grade','Ice can form on bridge decks or shaded stretches even when the road looks clear elsewhere.'],
    ['poor-visibility','winter','Snow is falling hard and visibility is poor. Which response gives you more time to react?', 'Use low beams, slow down, and increase your following gap','Use high beams and close the gap','Follow only the taillights of the vehicle ahead','Low beams help limit glare from falling snow. Slow down and leave a larger margin.'],
    ['hydroplane','driving','Your tires begin to hydroplane on a water-covered road. How should you respond?', 'Ease off the accelerator and avoid abrupt steering or braking','Brake hard immediately','Turn sharply toward the shoulder','Smooth inputs help the tires regain traction. Slow down before standing water when possible.'],
    ['abs-stop','driving','You need to stop urgently in a car with ABS. What should you do with the brake pedal?', 'Apply firm continuous pressure','Pump the brake pedal repeatedly','Release the pedal whenever it pulses','ABS can make the pedal pulse. Maintain firm pressure and steer as needed.'],
    ['curve-speed','driving','When is the best time to reduce speed for a tight curve?', 'Before entering the curve','Only after reaching the middle of the curve','After the car has started sliding','Slow before the curve so less braking is needed while turning.'],
    ['night-glare','driving','Oncoming headlights are dazzling you at night. Where should you direct your gaze?', 'Toward the right edge of your lane while continuing to scan','Directly into the lights','Down at the dashboard until the car passes','Use the right edge as a visual reference and adjust speed to what you can see.'],
    ['rear-close','oea','A driver is following you too closely. What is a safer response?', 'Increase your space ahead and avoid sudden braking','Brake sharply to warn the driver','Speed up until the driver drops back','Extra room ahead lets you slow more gradually if something changes.'],
    ['backing-scan','workbook','Before backing out of a parking space, what should you check?', 'The surroundings, including blind spots and people near the vehicle','Only the backup-camera screen','Only the rearview mirror','Scan around the car. A backup camera can assist, but it cannot replace observation.'],
    ['park-downhill','driving','When parking downhill beside a curb, which way should you turn the front wheels?', 'Toward the curb','Away from the curb','Straight ahead','If the car starts to roll forward, angled wheels help it come against the curb.'],
    ['park-uphill','driving','When parking uphill beside a curb, which way should you turn the front wheels?', 'Away from the curb','Toward the curb','Always straight ahead','If the car rolls backward, the angled front wheel can come against the curb.'],
    ['eco-driving','course','Which habit makes city driving smoother and typically uses less fuel?', 'Look ahead and ease off early when traffic will slow','Accelerate hard toward red lights','Hold the brakes and accelerator together','Anticipating stops reduces needless acceleration and hard braking.'],
    ['tyre-pressure','driving','Where should you check the recommended cold tire pressure for your vehicle?', 'The vehicle placard or owner’s manual','The tire sidewall’s maximum pressure only','The fuel gauge','Use the car manufacturer’s recommended pressure for the vehicle and its load.'],
    ['vehicle-setup','workbook','You have just taken the wheel of a car you have never driven. What should you do before moving?', 'Adjust the seat and mirrors and identify the controls','Drive first and adjust everything at the next light','Use only the centre mirror until you know the car','Set up the vehicle while stopped so you can operate it and see clearly.'],
    ['loose-objects','course','What should you do with a heavy bag before driving?', 'Secure it or put it in the trunk','Leave it loose on the rear shelf','Put it where it can slide under the pedals','Loose objects can move during hard braking and can injure occupants or interfere with the controls.']
  ]
};

for (const [game, items] of Object.entries(studyItems)) {
  for (const [id, source, prompt, answer, distractorA, distractorB, reason, sign] of items) {
    questions.push(choice(id, game, prompt, [answer, distractorA, distractorB], reason, source, sign));
  }
}

function examSection(item) {
  if (item.game === 'signs') return 'signs';
  if (item.game === 'conditions') return 'skills';
  if (item.game === 'decisions' || ['accompany', 'curfew'].includes(item.id)) return 'rules';
  return null;
}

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
