import type { IeltsSection } from "@endoora/contracts";

type Item = [statement: string, answer: string, evidence: string];

function passage(target: IeltsSection, title: string, content: string, start: number, items: Item[]): IeltsSection {
  return {
    ...target, passage_title: title, passage_content: content,
    instructions: "Decide whether each statement is True, False or Not Given. Use one word or a number from the text for each gap.",
    questions: items.map(([prompt, key, explanation], i) => {
      const n = start + i;
      return {
        id: target.module_id + "-q" + n, section_id: target.id, question_number: n,
        question_type: prompt.includes("___") ? "fill_in_the_blank" : "true_false_not_given",
        prompt: prompt.replace("___", "[blank_" + n + "]"), accepted_answers: [key], explanation,
      };
    }),
  };
}

export function libraryNotices(target: IeltsSection) {
  return passage(target, "Borrowing tools and attending workshops", `
    <p><strong>A · The Hill Street Tool Library</strong></p>
    <p>You do not need a garden to join. Anyone aged 18 or over who lives in the district can register.
    Take proof of your address and a photograph to reception. Annual membership costs £12. There is no additional charge for borrowing hand tools.
    You may take up to 3 items home for a week. Power tools are for use in our workshop only.</p>
    <p>If you need to keep an item longer, phone us before the due date. We can grant one extension unless another member has reserved it.
    Please clean tools before returning them. Report damage immediately, even if you think you can repair it yourself.</p>
    <p><strong>B · Saturday skills sessions</strong></p>
    <p>Our next session covers bicycle maintenance. Non-members are welcome. Book online by Thursday and bring your own bicycle.
    We supply the tools. Classes start at 10 am in the courtyard behind the library. In wet weather we move to the garage.
    Each group has space for 8 people. The session is free, but participants pay for any replacement parts they use.</p>`, 1, [
    ["Only people with gardens can become members.", "False", "Residents do not need a garden."],
    ["Members pay a separate fee each time they borrow a hand tool.", "False", "Hand tools carry no additional charge."],
    ["Power tools must stay in the workshop.", "True", "The workshop is the only permitted location."],
    ["A reservation by someone else can prevent an extension.", "True", "Another member's reservation takes priority."],
    ["The library offers a discount to students.", "Not Given", "The notice gives a standard annual price only."],
    ["You should tell the library about damage before attempting your own repair.", "True", "Report damage immediately."],
    ["Visitors must join the library before taking a class.", "False", "Non-members are welcome."],
    ["The minimum age for membership is ___.", "18", "Residents aged 18 and over can register."],
    ["In addition to proof of address, applicants must bring a ___.", "photograph", "Reception asks for both items."],
    ["Members may borrow a maximum of ___ items at once.", "3", "The loan limit is 3 items."],
    ["The last day for booking a class is ___.", "Thursday", "Book online by Thursday."],
    ["Participants must provide their own ___.", "bicycle", "The library supplies tools only."],
    ["If it rains, the class takes place in the ___.", "garage", "The garage is the wet-weather venue."],
    ["Each class is limited to ___ participants.", "8", "Each group has 8 places."],
  ]);
}

export function staffTraining(target: IeltsSection) {
  return passage(target, "Staff development and travel expenses", `
    <p><strong>Training policy</strong></p>
    <p>All staff, including part-time employees, have access to the training portal from their first day.
    Before enrolling on an external course, agree a learning objective with your supervisor. Applications must reach the training team at least
    21 days before the course starts. Attach the syllabus and the full cost. A place is confirmed only when you receive written approval.
    The company pays the provider directly, so do not use a personal card.</p>
    <p>Attendance at compulsory sessions counts as working time. Optional evening classes are taken in your own time.
    Within a week of returning, upload a certificate to the portal and arrange a short presentation for your team.</p>
    <p><strong>Travel and accommodation</strong></p>
    <p>Use the train wherever possible and book standard class. Taxis may be claimed only when public transport is unavailable.
    Overnight accommodation requires separate permission from the finance department. The hotel allowance is £95 per night, including breakfast.
    Dinner is reimbursed separately up to £18. Submit itemised receipts through the expenses system by the last Friday of the month.
    The payroll team processes approved claims in the following month.</p>`, 15, [
    ["Part-time staff must wait a month before using the portal.", "False", "Access starts on the first day for all staff."],
    ["Submitting an application guarantees a place.", "False", "Written approval is required."],
    ["Employees are expected to pay the course provider themselves.", "False", "The company pays directly."],
    ["Mandatory training is treated as working time.", "True", "Compulsory sessions count as work."],
    ["The team presentation must last exactly ten minutes.", "Not Given", "No precise length is specified."],
    ["Staff may claim a taxi fare if no public transport is available.", "True", "This is the exception to the public transport rule."],
    ["Breakfast is covered by the hotel allowance.", "True", "The nightly rate includes breakfast."],
    ["Discuss your learning objective with your ___.", "supervisor", "Agree an objective with the supervisor."],
    ["Apply at least ___ days in advance.", "21", "The training team needs 21 days."],
    ["After the course, upload a ___ to the portal.", "certificate", "The certificate is due within a week."],
    ["Book train tickets in ___ class.", "standard", "Only standard class is specified."],
    ["The ___ department must approve overnight stays.", "finance", "Separate permission comes from finance."],
    ["The maximum amount for dinner is £___.", "18", "Dinner is reimbursed up to £18."],
  ]);
}
