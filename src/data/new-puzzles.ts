export const difficulty=(level:number)=>level<=15?'Easy':level<=35?'Medium':'Hard';
const settings=[
 ['The final chapter','a seaside bookshop','Mara Vale, the shop owner','a rare first edition','the reading room'],
 ['Curtain call','an old city theater','Leo Reyes, the director','a missing contract','the costume room'],
 ['The midnight ferry','an overnight ferry','Nico Santos, the purser','a passenger ledger','the chart room'],
 ['A bitter harvest','a mountain coffee estate','Alma Cruz, the estate manager','a land deed','the tasting room'],
 ['The silent gallery','a private art gallery','Ivo Lim, the curator','a forged painting','the restoration studio'],
 ['One last course','a waterfront restaurant','Celia Tan, the head chef','a recipe notebook','the pantry'],
 ['The orchid house','a botanical conservatory','Ramon Flores, the botanist','a plant patent','the potting shed'],
 ['Static at midnight','a community radio station','Ada Solis, the producer','a recorded confession','the sound booth'],
 ['The last guest','a hilltop guesthouse','Tomas Yu, the proprietor','a disputed will','the linen room'],
 ['A broken melody','a music academy','Lina Ramos, the tutor','an audition score','the practice hall'],
 ['The ivory rook','a chess club','Oscar Diaz, the club treasurer','a tournament fund','the analysis room'],
 ['The paper trail','a local newspaper office','Vera Ong, the editor','an unpublished exposé','the archive'],
 ['The lighthouse keeper','a coastal lighthouse','Emil Navarro, the keeper','a shipping log','the lamp room'],
 ['The empty platform','a heritage railway museum','Pilar Lee, the custodian','a stolen watch','the signal cabin'],
 ['A stitch in time','a fashion atelier','Dario Silva, the designer','a design portfolio','the fitting room'],
 ['The locked observatory','a mountain observatory','Elena Vega, the astronomer','a discovery journal','the control room'],
 ['The final bid','an auction house','Bruno Sy, the auctioneer','an altered valuation','the appraisal room'],
 ['A spoonful of doubt','a neighborhood bakery','Rosa Mercado, the baker','a partnership agreement','the flour store'],
 ['The last frame','a film studio','Andres Luz, the producer','a damaged film reel','the editing suite'],
 ['The missing tide','a marine research station','Mina Bello, the researcher','a falsified report','the wet laboratory'],
 ['The porcelain secret','a pottery workshop','Ben Castillo, the potter','a kiln schedule','the glazing room'],
 ['The hotel register','a grand hotel','Cora Velasco, the manager','a hidden guest register','the service office'],
 ['The green room','a television studio','Joel Aquino, the host','a threatening letter','the rehearsal room'],
 ['The last delivery','a flower shop','Faye Torres, the florist','a delivery receipt','the cold store'],
 ['The stolen recipe','a cooking school','Luis Garcia, the instructor','a scholarship list','the demonstration kitchen'],
 ['The silver compass','a sailing club','Iris Luna, the commodore','an insurance claim','the equipment locker'],
 ['A quiet collection','a stamp museum','Marco Go, the collector','a counterfeit stamp','the sorting room'],
 ['The final toast','a vineyard lodge','Sara Delos, the vintner','a revised inheritance','the barrel cellar'],
 ['The hidden ledger','a village bank','Diego Chua, the auditor','a concealed account','the records room'],
 ['The brass key','a clock repair shop','Nora Perez, the clockmaker','a valuable mechanism','the back workshop'],
 ['The painted mask','a festival pavilion','Paolo David, the organizer','a diverted donation','the props tent'],
 ['The winter garden','a country manor','Lara Neri, the hostess','a family trust','the glass conservatory'],
 ['The last experiment','a science institute','Felix Co, the lab director','a research claim','the instrument room'],
 ['A folded map','a travel agency','Gia Salcedo, the owner','a forged itinerary','the planning office'],
 ['The unread letter','a historic post office','Eric Tolentino, the archivist','a sealed letter','the parcel room'],
 ['The missing witness','a legal library','Dina Robles, the librarian','a witness statement','the study annex'],
 ['The last lantern','a riverside inn','Hugo Medina, the innkeeper','a secret reservation','the lantern store'],
 ['The velvet case','a jewelry studio','Alina Bautista, the jeweler','a switched gemstone','the polishing room'],
 ['The final rehearsal','a dance company','Mateo Palma, the choreographer','a casting decision','the mirror studio'],
 ['The paper crane','a stationery boutique','Eva Villanueva, the designer','a licensing agreement','the printing room'],
 ['The amber bottle','a perfume workshop','Simon Angeles, the perfumer','a stolen formula','the blending room'],
 ['The midnight auction','an antique market','Bea Manalo, the dealer','a forged provenance','the valuation booth'],
 ['A quiet departure','an airport lounge','Anton Roces, the concierge','a passport copy','the staff room'],
 ['The final impression','a printmaking studio','Cris Pineda, the artist','a stolen printing plate','the drying room'],
 ['The glass feather','a bird sanctuary','Sofia Alonzo, the warden','a trafficking report','the feed store'],
 ['The blue envelope','a municipal archive','Noel Francisco, the clerk','a changed property map','the map vault'],
 ['The last broadcast','a weather station','Yna Pascual, the forecaster','a tampered sensor log','the telemetry room'],
 ['A knot of suspicion','a weaving cooperative','Renato Estrella, the coordinator','a missing payment','the dye room'],
 ['The unfinished mosaic','a restoration school','Clara Soriano, the restorer','a disputed commission','the materials room'],
 ['The closing bell','a private detective agency','Gabriel Laurel, the investigator','a case dossier','the evidence room']
] as const;
const names=['Alex Moreno','Bea Santiago','Carlo Mendoza','Dani Rivera','Eli Salazar','Fran Villanueva','Gio Mercado'];
const roles=['assistant','business partner','former colleague','supplier','caretaker','accountant'];
const inks=['violet','blue','green','black','red','brown'];
const shoes=['herringbone','diamond','circle','zigzag','square','wave'];
export const mysteries=settings.map(([name,setting,victim,object,room],i)=>{
 const level=i+1,n=level<=15?3:level<=35?4:5,answer=(i*7+2)%n;
 const suspects=Array.from({length:n},(_,j)=>({id:`suspect-${j}`,name:names[(i+j)%names.length],role:roles[(i+j)%roles.length],ink:inks[(j+i)%6],shoe:shoes[(j+2*i)%6],badge:String(10+i*5+j),minute:3+j*3,hand:j%2?'left':'right',motive:`A dispute with ${victim.split(',')[0]} over ${object}.`,statement:`I entered ${room} at 8:${String(3+j*3).padStart(2,'0')} p.m., left at 8:${String(4+j*3).padStart(2,'0')} p.m., and went straight to the courtyard.`}));
 const killer=suspects[answer],mode=i%5;
 const evidence=mode===0?`A note torn from the killer's pocket was written in ${killer.ink} ink. The forensic team matched that ink to the pen used in the struggle.`:mode===1?`A fresh ${killer.shoe}-pattern sole print crossed the spilled wax beside the victim. Investigators established that it was left during the attack.`:mode===2?`The access reader recorded badge ${killer.badge} in the room during the fatal minute.`:mode===3?`A continuously recorded entrance camera confirms every suspect's stated entry and departure times. The courtyard camera confirms that each remained outside after leaving. No other door or window was used. Compare these intervals with the fatal time.`:`The victim pulled a thread from the attacker's cuff. The laboratory found ${killer.ink} ink on it and a ${killer.shoe}-pattern wax fragment attached to the same sleeve.`;
 const clues=[`The medical examiner and a synchronized audio recorder place the fatal attack at 8:${String(killer.minute).padStart(2,'0')}:30 p.m.`,evidence,
 `The scene was sealed immediately. All listed badge, pen and shoe records were checked that evening; none were borrowed, shared or exchanged. There was one attacker, among the listed suspects.`,
 ...(level>15?[`The dispute about ${object} gave everyone a possible motive. Motive alone does not identify the killer; match the physical evidence or verified timeline.`]:[]),
 ...(level>35?[`A clock in the hallway was seven minutes slow. Its display was excluded from the verified times above. A discarded glove belonged to a visitor who left at noon; it predates the crime.`]:[])];
 return {id:`mm-${String(level).padStart(2,'0')}`,level,tier:difficulty(level),name,setting,victim,room,object,suspects,clues,answer:killer.id,mode,explanation:`${killer.name} is the only suspect matching the decisive evidence. ${mode===0?`Their pen used ${killer.ink} ink.`:mode===1?`Their shoes have ${killer.shoe} soles.`:mode===2?`Badge ${killer.badge} was assigned to them.`:mode===3?`They were still in ${room} at 8:${String(killer.minute).padStart(2,'0')}; the other suspects' camera-confirmed departures exclude them.`:`Their pen and shoe records match both trace findings.`} The records exclude every other suspect.`,hint:mode===0?'Compare the ink in the evidence with every suspect’s pen.':mode===1?'Match the fresh sole print to the shoe records.':mode===2?'Find the owner of the recorded badge.':mode===3?'Compare the fatal minute with each camera-confirmed departure.':'Match both the ink and the sole pattern; ignore the old glove.'};
});
const messages=[
 ['A small beginning','A LITTLE CURIOSITY GOES A LONG WAY.'],['Quiet courage','TAKE ONE SMALL STEP AND THEN ANOTHER.'],['Between pages','EVERY BOOK OPENS A DIFFERENT DOOR.'],['Morning light','LET THE MORNING ARRIVE AT ITS OWN PACE.'],['A good question','WONDER IS THE FIRST STEP TOWARD DISCOVERY.'],
 ['A pocket of peace','MAKE A LITTLE ROOM FOR SOMETHING YOU LOVE.'],['Fresh eyes','A FAMILIAR PATH CAN HOLD A NEW SURPRISE.'],['Slow progress','SMALL STEPS STILL MOVE YOU FORWARD.'],['Garden thoughts','GIVE YOUR IDEAS TIME TO TAKE ROOT.'],['Open windows','A FRESH BREEZE CAN CHANGE THE WHOLE ROOM.'],
 ['Paper worlds','TURN A PAGE AND LET THE WORLD GROW WIDER.'],['Little victories','A QUIET VICTORY IS STILL WORTH CELEBRATING.'],['Kind words','KINDNESS CAN TRAVEL FARTHER THAN YOU THINK.'],['A clear sky','LOOK UP AND NOTICE THE SHAPE OF THE CLOUDS.'],['At your pace','YOU DO NOT HAVE TO RUSH TO FIND YOUR WAY.'],
 ['Hidden patterns','PATTERNS OFTEN APPEAR WHEN WE STOP EXPECTING THEM.'],['A softer landing','REST CAN BE PART OF THE JOURNEY RATHER THAN ITS END.'],['The next chapter','AN UNFINISHED CHAPTER STILL HAS ROOM FOR POSSIBILITY.'],['A wandering thought','FOLLOW A STRAY THOUGHT AND SEE WHERE IT LEADS.'],['The careful observer','THE SMALLEST DETAIL MAY CHANGE THE WHOLE PICTURE.'],
 ['Room to grow','LEARNING SOMETHING NEW BEGINS WITH BEING A BEGINNER.'],['A gentle reminder','NOT EVERY MOMENT NEEDS TO BECOME A MEASUREMENT.'],['An open shelf','A WELL LOVED BOOK MAKES A ROOM FEEL LESS EMPTY.'],['The long road','SOME JOURNEYS ARE BETTER WHEN WE LEAVE ROOM TO WANDER.'],['Evening ritual','SET DOWN THE DAY AND PICK UP A LITTLE PEACE.'],
 ['Thread by thread','PATIENCE TURNS A TANGLE INTO SOMETHING WE CAN UNDERSTAND.'],['New perspective','CHANGE THE QUESTION AND YOU MAY FIND A DIFFERENT ANSWER.'],['The listening room','SOMETIMES THE MOST USEFUL THING WE CAN OFFER IS ATTENTION.'],['In good company','SHARED SILENCE CAN FEEL AS WARM AS A CONVERSATION.'],['A turning point','YOU CAN BEGIN AGAIN WITHOUT RETURNING TO THE BEGINNING.'],
 ['Outside the margin','THE MOST INTERESTING IDEAS SOMETIMES LIVE IN THE MARGINS.'],['A little mystery','CURIOSITY MAKES AN ORDINARY AFTERNOON FEEL LIKE AN ADVENTURE.'],['The patient reader','A DIFFICULT PAGE BECOMES CLEARER WHEN WE READ IT TWICE.'],['A quiet craft','PRACTICE BUILDS A BRIDGE BETWEEN AN IDEA AND A SKILL.'],['Coming home','HOME CAN BE A PLACE OR A PERSON OR A FAMILIAR STORY.'],
 ['The night garden','SOME FLOWERS WAIT UNTIL EVENING TO SHOW THE WORLD THEIR COLORS.'],['Beyond the answer','UNDERSTANDING WHY SOMETHING WORKS CAN BE MORE SATISFYING THAN BEING RIGHT.'],['The unhurried hour','AN HOUR SPENT FOLLOWING YOUR CURIOSITY IS AN HOUR THAT BELONGS TO YOU.'],['Unexpected connections','DISTANT IDEAS SOMETIMES MEET IN THE QUIET SPACE BETWEEN TWO QUESTIONS.'],['A well worn map','A MAP CAN SHOW THE ROAD BUT ONLY WALKING TEACHES YOU THE LANDSCAPE.'],
 ['After the rain','THE WORLD DOES NOT BECOME LESS BEAUTIFUL BECAUSE WE HAVE SEEN IT BEFORE.'],['The thoughtful pause','PAUSING TO RECONSIDER IS A FORM OF PROGRESS THAT DOES NOT ALWAYS LOOK LIKE MOVEMENT.'],['An ordinary wonder','PAYING ATTENTION CAN TURN AN ORDINARY THING INTO A SOURCE OF ENDLESS WONDER.'],['The unfinished shelf','A SHELF OF UNREAD BOOKS IS A COLLECTION OF CONVERSATIONS STILL WAITING TO BEGIN.'],['An honest question','ADMITTING WHAT WE DO NOT KNOW MAKES ROOM FOR SOMETHING WE HAVE NEVER UNDERSTOOD.'],
 ['A circle of light','WE DO NOT NEED TO SEE THE ENTIRE PATH TO TAKE THE NEXT CAREFUL STEP.'],['The secret rhythm','WITH ENOUGH PATIENCE A CONFUSING PATTERN CAN BECOME A FAMILIAR AND COMFORTING RHYTHM.'],['The generous mind','AN OPEN MIND CAN HOLD A QUESTION WITHOUT HURRYING TO CLOSE IT WITH AN ANSWER.'],['A lasting impression','THE STORIES WE CARRY CHANGE A LITTLE EACH TIME WE SHARE THEM WITH SOMEONE NEW.'],['Your next adventure','WHEN THE LAST PAGE CLOSES THERE IS ALWAYS ANOTHER STORY WAITING SOMEWHERE TO BE FOUND.']
];
export const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const cryptograms=messages.map(([name,plain],i)=>{
 let state=937+i*1709;let shuffled=[...alphabet];
 for(let j=25;j>0;j--){state=(Math.imul(state,1664525)+1013904223)>>>0;const k=state%(j+1);[shuffled[j],shuffled[k]]=[shuffled[k],shuffled[j]];}
 // A cipher with no self-mapping letters avoids free accidental answers.
 for(let j=0;j<26;j++)if(shuffled[j]===alphabet[j]){const k=(j+1)%26;[shuffled[j],shuffled[k]]=[shuffled[k],shuffled[j]];}
 return {id:`cg-${String(i+1).padStart(2,'0')}`,level:i+1,tier:difficulty(i+1),name,plain,cipher:[...plain].map(c=>alphabet.includes(c)?shuffled[alphabet.indexOf(c)]:c).join(''),key:shuffled.join('')};
});
export type Mystery=typeof mysteries[number];
export type Cryptogram=typeof cryptograms[number];
