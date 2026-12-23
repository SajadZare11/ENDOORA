// Each pair gives two defensible positions on a single question.
const debates = [
  ["universities should focus on the skills employers need", "students need a broad education even when it has no immediate use at work"],
  ["cities should make public transport free", "passengers should pay fares so that services can improve"],
  ["schools should assign homework every day", "children should be free to choose how they spend their evenings"],
  ["governments should fund public art", "private donors should pay for art in public spaces"],
  ["employees should choose where they work", "teams benefit from working together in an office"],
  ["new housing should be built on the edges of cities", "cities should make better use of land in existing neighbourhoods"],
  ["children should learn a second language from their first year at school", "they should first become confident readers in their home language"],
  ["sports facilities should be available to everyone at no cost", "membership fees are necessary to maintain good facilities"],
  ["national museums should return objects to their countries of origin", "international collections should remain together"],
  ["young adults should spend a year working before university", "they should begin their degrees immediately after school"],
  ["companies should be responsible for recycling their packaging", "consumers should be responsible for disposing of it"],
  ["libraries should invest mainly in digital collections", "printed books should remain their first priority"],
  ["tourist numbers should be limited in historic towns", "local businesses need as many visitors as possible"],
  ["schools should teach practical cooking skills", "families should teach children how to prepare meals"],
  ["public money should support space research", "urgent problems on Earth deserve all available funding"],
  ["students should be assessed through a single final examination", "regular coursework gives a fairer picture of ability"],
  ["supermarkets should sell mainly local produce", "customers should have access to food from all over the world"],
  ["jobs should be offered on the basis of qualifications", "relevant experience is more important than certificates"],
  ["cities should replace some parking spaces with trees", "local shops need convenient parking to attract customers"],
  ["children should be encouraged to compete", "learning to cooperate is more important"],
  ["large employers should provide childcare at work", "childcare should be organised by local communities"],
  ["governments should subsidise renewable energy for homes", "households should pay for their own energy improvements"],
  ["online courses can replace university lectures", "face-to-face discussion is essential in higher education"],
  ["public parks should prioritise wildlife", "parks should offer more space for recreation"],
  ["schools should allow students to choose all their subjects", "everyone should study a common core of subjects"],
  ["newspapers should be funded by readers", "advertising is the best way to keep news accessible"],
  ["governments should improve existing roads", "new rail links would be a better investment"],
  ["children should have a say in family decisions", "parents should make important decisions on their own"],
  ["all school students should learn to play an instrument", "music lessons should be optional"],
  ["shops should close one day a week to give staff time off together", "shoppers need services every day"],
  ["scientists should share their findings freely", "research organisations should control access to valuable discoveries"],
  ["schools should require uniforms", "students should be free to choose their clothes"],
  ["people should be able to work beyond the usual retirement age", "older employees should make way for younger workers"],
  ["cities should protect every historic building", "some old buildings should be replaced to meet current needs"],
  ["specialist teachers should teach sport in primary schools", "classroom teachers should take responsibility for physical education"],
  ["towns should invest in attracting large companies", "supporting small local firms creates more lasting benefits"],
  ["public broadcasters should concentrate on education", "entertainment is equally important"],
  ["new drivers should learn basic vehicle maintenance", "driving lessons should focus only on road skills"],
  ["people should rent homes to stay mobile", "buying a home provides greater security"],
  ["neighbours should organise activities to welcome new residents", "newcomers should take the initiative"],
  ["friends should give honest advice even when it is uncomfortable", "protecting a friend's feelings matters more"],
  ["families should care for older relatives at home", "professional care offers greater independence"],
  ["people should keep the same occupation throughout their working lives", "changing careers helps people develop"],
  ["community centres should offer more activities for teenagers", "activities for all ages bring communities closer together"],
  ["people should repair household goods when they break", "replacing them is often more practical"],
  ["employers should reward individual achievements", "rewards should recognise the performance of the whole team"],
  ["local councils should organise regular street markets", "permanent shops meet the needs of residents better"],
];

const letters = [
  ["An appliance you ordered online arrived damaged.", "store manager", "describe the appliance and when you ordered it", "explain what was wrong when it arrived", "request a repair or replacement"],
  ["A friend has offered to look after your flat while you are away.", "friend", "thank your friend and confirm the dates", "explain how to collect the keys", "describe one important task in the flat"],
  ["Your evening course has moved to an inconvenient time.", "course organiser", "identify your class", "explain how the change affects you", "suggest an alternative arrangement"],
  ["You left a bag on a train last weekend.", "lost property officer", "give details of your journey", "describe the bag and its contents", "explain how to contact you"],
  ["A local sports club is looking for volunteers.", "club secretary", "explain why you are interested", "describe your experience", "say when you can help"],
  ["You are organising a small celebration in your garden.", "neighbour", "explain the occasion", "describe the arrangements you have made to limit noise", "invite your neighbour to join you"],
  ["You have been offered a job but cannot start on the proposed date.", "new manager", "thank the manager for the offer", "explain the delay", "propose a different start date"],
  ["A friend is thinking about moving to your town.", "friend", "describe a suitable neighbourhood", "explain the transport options", "offer help with the move"],
  ["A community garden near your home may close.", "local councillor", "explain how you use the garden", "describe the impact of its closure", "suggest a way to keep it open"],
];

export function essay(index: number) {
  const [a, b] = debates[index];
  return `Some people believe that ${a}. Others argue that ${b}.

Discuss both views and give your own opinion. Give reasons for your answer and include relevant examples from your own knowledge or experience. Write at least 250 words.`;
}

export function letter(index: number) {
  const [context, reader, ...points] = letters[index];
  return `${context}

Write a letter to ${["friend", "neighbour", "new manager", "local councillor"].includes(reader) ? "your" : "the"} ${reader}. In your letter:
- ${points.join("\n- ")}

Write at least 150 words. You do not need to write any addresses.`;
}
