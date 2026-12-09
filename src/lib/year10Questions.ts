import type { PracticeQuestion } from "./questions";

// "Year 10" practice questions from the teacher's Lesson 9 resources (Using and
// interpreting data: market research). Case studies and model answers are
// copied from the lesson sheet; the model answers are given to the marker as
// the mark scheme.

const TOPIC = "Spotting a business opportunity";
const SECTION = "Year 10";

const MODEL_NOTE =
  "Model answer (full marks) from the teacher's lesson resources. Credit any valid alternative points developed in the same way.";

const COAST_CLOTHING_RESEARCH = `Coast Clothing is an independent clothing retailer in Devon, selling T-shirts online and in two shops. Last year, 25% of its summer range remained unsold and had to be discounted.

Before launching its next range, the owner surveys 100 customers, asking open-ended questions about colours, designs and fit. Several customers say the current designs are too plain and the sizing is inconsistent. The owner wants to increase repeat purchases and reduce unsold stock.`;

const HARBOUR_BAKERY_RESEARCH = `Harbour Bakery operates three cafés in a seaside town. Its aim is to increase annual profit, but demand varies considerably throughout the year. Sales records show that iced drinks rise from 200 per week in winter to 500 per week in summer. Last summer, the cafés regularly ran out of ingredients.

Interviews with 60 customers also reveal demand for dairy-free drinks. The owner is considering ordering more ingredients and introducing oat milk, although this would increase costs.`;

const COAST_CLOTHING_RANGE = `Coast Clothing plans to launch a new summer range for customers aged 16–25. Last year, 25% of its summer stock remained unsold. It has £5,000 available for research and six weeks before orders must be placed. Its existing industry report is two years old.`;

const POD_POINT = `POD Point provides electric vehicle charging products and services. It needs to decide where to install charging points and which services to offer drivers.

For this classroom scenario, assume the business is considering new charging sites. It uses local electric vehicle registration figures, traffic counts and interviews with drivers about charging speed and convenience. Some survey responses are two years old, and demand may change as electric vehicle technology develops. Installing charging equipment requires substantial investment.`;

export const YEAR_10_QUESTIONS: PracticeQuestion[] = [
  {
    id: "y10-research-explain-qualitative",
    theme: 1,
    topic: TOPIC,
    section: SECTION,
    type: "explain",
    marks: 3,
    question: "Explain one benefit to a business of using qualitative market research.",
    context: COAST_CLOTHING_RESEARCH,
    markScheme: [
      MODEL_NOTE,
      "One benefit is a better understanding of customer opinions. This means that a business such as Coast Clothing can identify why customers dislike its plain designs and inconsistent sizing. As a result, this leads to products that better meet customer needs and fewer unsold T-shirts requiring discounts. Therefore, sales revenue may increase.",
    ].join("\n"),
  },
  {
    id: "y10-research-analyse-harbour",
    theme: 1,
    topic: TOPIC,
    section: SECTION,
    type: "analyse",
    marks: 6,
    question: "Analyse the impact of using market research data on Harbour Bakery.",
    context: HARBOUR_BAKERY_RESEARCH,
    markScheme: [
      `${MODEL_NOTE} Students should develop two chains of analysis using the case study.`,
      "One impact is improved stock planning. This means that Harbour Bakery can order more iced drinks before summer, when weekly sales rise from 200 to 500. As a result, this leads to fewer lost sales caused by running out of stock. Therefore, sales revenue may increase.",
      "Another impact is improved product development. This means that Harbour Bakery can introduce dairy-free drinks in response to customer interviews. As a result, this leads to more customers having their needs met and potentially buying drinks. Therefore, profit may increase if the additional revenue exceeds the costs.",
    ].join("\n"),
  },
  {
    id: "y10-research-justify-coast",
    theme: 1,
    topic: TOPIC,
    section: SECTION,
    type: "justify",
    marks: 9,
    question:
      "Coast Clothing is considering two options:\nOption 1: Conduct customer interviews (£4,000). Interview 80 target customers about designs, fit and prices. This will take four weeks.\nOption 2: Buy an updated industry report (£1,500). Available immediately, it covers national clothing trends and competitors but does not test Coast Clothing's designs.\nJustify which one of these two options Coast Clothing should choose.",
    context: COAST_CLOTHING_RANGE,
    markScheme: [
      "Model answer (full marks) from the teacher's lesson resources. Either option can be justified; credit a well-supported case for Option 2 equally.",
      "The option I have chosen is Option 1: conduct customer interviews.",
      "One benefit of this option is that Coast Clothing can discover why customers prefer particular designs. This means that it can tailor its new range to customer needs. As a result, this leads to fewer unsold products and potentially higher sales. Therefore, profit may increase.",
      "One disadvantage of this option is that interviews can be time-consuming. This means that Coast Clothing would spend £4,000 and four weeks interviewing only 80 customers. As a result, this leads to a risk of unrepresentative findings. Therefore, the new range may not appeal to the wider market.",
      "The option I have chosen is better than Option 2 because interviews provide specific feedback on its own designs, whereas an updated industry report may only identify general trends.",
      "However, this depends on whether Coast Clothing can recruit a representative sample within its £5,000 budget. Therefore, interviews are preferable if the sample is sufficiently representative; otherwise, the updated report may be more useful.",
    ].join("\n"),
  },
  {
    id: "y10-research-evaluate-reliability",
    theme: 1,
    topic: TOPIC,
    section: SECTION,
    type: "evaluate",
    marks: 12,
    question: "Evaluate the importance of the reliability of market research data for POD Point.",
    context: POD_POINT,
    markScheme: [
      `${MODEL_NOTE} Students should give a balanced argument applied to POD Point and a supported judgement.`,
      "Reliable market research is information that can be trusted to support business decisions.",
      "One benefit of reliable market research is improved investment decisions. This means that POD Point can identify locations where demand for electric vehicle charging is likely to be high. As a result, this leads to greater use of its charging points. Therefore, sales revenue may increase and the business may recover its investment more quickly.",
      "Another benefit of reliable market research is a better understanding of customer needs. This means that POD Point can identify preferences for charging speed and convenience. As a result, this leads to services that are more attractive to drivers than those of competitors. Therefore, customer loyalty and market share may increase.",
      "One disadvantage is that even reliable market research can become outdated. This means that changes in electric vehicle technology or demand may make POD Point's forecasts less accurate. As a result, this leads to a risk of investing in charging points that are underused. Therefore, the business may experience lower profits despite having carried out reliable research.",
      "Overall, reliable market research is very important because installing charging points requires investment that may be costly to reverse. It depends on how quickly the electric vehicle market changes and whether POD Point can act on the findings. Therefore, reliable research should be combined with financial forecasts and site assessments, as even strong demand may not justify investment if installation costs are too high.",
    ].join("\n"),
  },
];
