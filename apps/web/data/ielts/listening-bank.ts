import type { IeltsModule, IeltsSection } from "@endoora/contracts";

// One source for the script, answer key and notes. One turn per line.
const scenes = [
  {
    title: "Booking a short course",
    topics: ["Photography", "Pottery", "Gardening"],
    labels: ["Surname", "Course begins in", "Day of class", "Number of weeks", "Building", "Room number", "Bring your own", "Total fee (£)", "Payment deadline (day)", "Confirmation sent by"],
    values: [
      ["Wilson", "April", "Tuesday", "eight", "Oak", "twelve", "camera", "sixty", "Friday", "email"],
      ["Green", "May", "Wednesday", "six", "Pine", "fourteen", "apron", "ninety", "Thursday", "post"],
      ["Brown", "June", "Monday", "ten", "Lake", "sixteen", "gloves", "eighty", "Saturday", "email"],
    ],
    script: `Good morning. You're through to the adult learning centre. Are you calling about the # course?
Yes, I filled in a form for my daughter last year. This time it's for me. My surname is @0, and my first name is Jane.
I have your details here. Now, the winter group is full. Would you be able to start in @1 instead?
That depends. I work at the hospital most weekends. Is there a weekday group?
Yes. We used to meet on Thursday afternoons, but the tutor has moved the class to @2 evenings. The course runs for @3 weeks, with a break in the middle.
That sounds ideal. Is it still in the main college building?
Only the office is there now. You want the @4 building, beside the sports hall. Go up one flight of stairs and look for room number @5.
Will I need to buy any special equipment before the first lesson?
We'll provide all the materials, but you'll need to bring your own @6. As for the fee, the website still shows last year's price. It's @7 pounds for the whole course now.
Can I pay on the first evening?
I'm afraid we need payment by @8 this week to secure your place. Once it arrives, we'll send confirmation by @9.
Thanks. I'll take care of it today.`,
  },
  {
    title: "Visitor information",
    topics: ["Riverside Park", "Woodland Park", "Hillside Park"],
    labels: ["Original use of site", "Year opened to visitors", "Entrance for cars", "Collect maps at the", "First stop on guided walk", "Animal on the park logo", "Maximum group size", "Picnic area beside the", "Shop sells local", "Facility closed today"],
    values: [
      ["farm", "1998", "south", "cafe", "bridge", "otter", "twelve", "lake", "honey", "playground"],
      ["quarry", "2005", "east", "kiosk", "tower", "fox", "fifteen", "river", "jam", "gallery"],
      ["nursery", "2012", "west", "office", "orchard", "badger", "twenty", "pond", "cheese", "museum"],
    ],
    script: `Welcome to #. Before you set off, let me tell you a little about the place. It's hard to imagine now, but this entire site was once a @0. The council bought the land in the early nineties. It took a long time to make the paths safe, so the park didn't open to visitors until @1.
For anyone coming back tomorrow, the north gate is for pedestrians only. If you're driving, please use the @2 entrance. We have free maps, but the guides no longer carry them. Pick one up at the @3 before you leave.
Those of you joining the guided walk will stop at the @4 first, where there's a wonderful view of the valley. Keep your eyes open for wildlife. You may even spot the @5 that appears on our logo. We keep groups small to avoid disturbing the animals, so each guide takes a maximum of @6 people.
Now, lunch. There are benches all along the route, but the designated picnic area is beside the @7. If you'd like something to take home, our little shop sells @8 produced just down the road. Finally, one change to the printed programme. The @9 is closed today for repairs. Everything else is open as usual.`,
  },
  {
    title: "Planning a student survey",
    topics: ["Campus transport", "Library services", "Student housing"],
    labels: ["First group to interview", "Place for recruitment", "Maximum interview length (minutes)", "Remove question on", "Add question on", "Pilot sample size", "Equipment to borrow", "Use a code instead of a", "Display results in", "Send draft to"],
    values: [
      ["commuters", "station", "ten", "income", "safety", "five", "recorder", "name", "charts", "Helen"],
      ["graduates", "library", "eight", "age", "lighting", "six", "tablet", "name", "tables", "David"],
      ["tenants", "canteen", "twelve", "nationality", "heating", "four", "microphone", "name", "graphs", "Sarah"],
    ],
    script: `Shall we go through the plan for our project on #? We said we'd include staff eventually. Who should we interview first?
I think @0. They have direct experience of the issues we want to investigate. Rather than sending out a mass email, let's recruit people in person at the @1.
Good idea, but people there are often in a hurry. Fifteen minutes might be too much to ask.
Agreed. Let's limit each interview to @2 minutes. I've read through the questions, and I think the one about @3 is too personal. Can we take that out?
Definitely. That leaves space for something new. We've missed the issue of @4, which several students mentioned at the last meeting.
I'll add that. How about trying out the revised version with @5 people before we start the main study?
That should be enough for a pilot. I'll borrow a @6 from the media department so we can concentrate on listening.
Remember to get permission first. And when we type up the interviews we should use a code instead of a @7 for each participant.
Of course. What about presenting the numerical results? A long written description could be quite confusing.
Let's put them in @8. We can always discuss unusual findings in the text. Once you've finished the first draft, send it to @9 for comments.
Right, I'll do that before our next tutorial.`,
  },
  {
    title: "Field research in cities",
    topics: ["Urban heat", "Traffic noise", "Air quality"],
    labels: ["First study area", "Sensors attached to", "Interval between readings (minutes)", "Device used for comparison", "Weather that caused data loss", "Month of repeat study", "Additional sites near", "Volunteers recruited through", "Results published as interactive", "Next study will include"],
    values: [
      ["market", "bicycles", "five", "thermometer", "rain", "July", "parks", "schools", "maps", "rooftops"],
      ["harbour", "buses", "three", "meter", "wind", "September", "hospitals", "clubs", "maps", "tunnels"],
      ["square", "taxis", "ten", "monitor", "snow", "March", "factories", "libraries", "maps", "suburbs"],
    ],
    script: `Today we'll consider a field experiment on #. The aim was to capture differences between neighbouring streets that a single central measuring station might miss. Our first study focused on a busy @0 in the old part of town. This was an attractive starting point because the surrounding streets varied considerably in width.
Instead of installing expensive equipment on every corner, we attached small sensors to @1. Initially the devices recorded continuously, but their batteries ran out before midday. We settled on an interval of @2 minutes between readings. To assess accuracy we compared the results with readings from a stationary @3 at a fixed point on the route.
One problem emerged unexpectedly. Heavy traffic slowed the team down but did not affect the equipment. It was the @4 that caused us to lose nearly a third of the data. We therefore repeated the experiment in @5, adding several sites near @6 to broaden the range of environments represented.
This expansion required more people. Local newspapers covered the project, but we actually recruited our volunteers through @7. After training, each volunteer followed a fixed route at the same time every day.
Rather than simply releasing a spreadsheet, we published the findings as interactive @8. Residents could then compare their own street with other parts of the city. One limitation remains. Our measurements cover only the central district at ground level. In the next study, we plan to include @9 as well.`,
  },
];

const numbers: Record<string, string> = {
  three: "3", four: "4", five: "5", six: "6", eight: "8", ten: "10", twelve: "12",
  fourteen: "14", fifteen: "15", sixteen: "16", twenty: "20", sixty: "60", eighty: "80", ninety: "90",
};
const spellings: Record<string, string> = { cafe: "café", email: "e-mail", harbour: "harbor", meter: "metre" };

export function listeningSection(part: number, version: number, moduleId: string): IeltsSection {
  const scene = scenes[part];
  const values = scene.values[version];
  const topic = scene.topics[version];
  const id = moduleId + "-part-" + (part + 1);
  const fill = (line: string) => line.replace("#", topic).replace(/@(\d)/g, (_, i) => values[Number(i)]);
  return {
    id, module_id: moduleId, section_number: part + 1,
    passage_title: topic,
    passage_content: `<p>Part ${part + 1} · ${scene.title}</p><p>Read the notes before playing this recording. Check your answers before moving to the next part.</p>`,
    instructions: "Complete the notes. Write ONE WORD AND/OR A NUMBER for each answer.",
    transcript: fill(scene.script),
    audio_url: `/audio/practice/ielts-v1-${part}-${version}.mp3`,
    questions: values.map((value, i) => {
      const n = part * 10 + i + 1;
      const evidence = scene.script.split(/(?<=[.!?])\s+/).find(s => s.includes("@" + i))!;
      return {
        id: id + "-q" + n, question_number: n, section_id: id, question_type: "fill_in_the_blank",
        prompt: scene.labels[i] + ": [blank_" + n + "]",
        accepted_answers: [value, numbers[value], spellings[value]].filter(Boolean),
        explanation: fill(evidence),
      };
    }),
  };
}

export function listeningPractice(module: IeltsModule, index: number): IeltsModule {
  // A permutation of base-three digits gives each set its own sequence of recordings.
  const sequence = (index * 31 + 7) % 81;
  const sections = scenes.map((_, part) =>
    listeningSection(part, Math.floor(sequence / (3 ** part)) % 3, module.id));
  return { ...module, sections, audio_url: sections[0].audio_url };
}
