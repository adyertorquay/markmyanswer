import type { PracticeQuestion } from "./questions";

// Theme 2, 2.5 Making human resource decisions: 3, 6, 9 and 12-mark practice
// questions for four topics, each with its own case study (fictional
// businesses written for MarkMyAnswer) and indicative content for the marker.

const TOPIC = "Making human resource decisions";
const TRAINING = "Effective training";
const FINANCIAL = "Financial motivation";
const NON_FINANCIAL = "Non-financial motivation";
const RECRUITMENT = "Internal and external recruitment";

const POINT_MARKED_NOTE =
  "Point-marked: 1 mark for identifying a relevant point (AO1) and up to 2 further marks for linked development (AO2/AO3a). Linking the answer to the business is good practice and should be credited, but any valid point developed in the same way can score full marks.";

// ---------------------------------------------------------------- Training

const PEDAL_POINT = `Pedal Point Cycles is an independent bike shop in Exeter, set up in 2017 by Marcus Reid. It employs nine staff: five sales assistants and four mechanics. As well as selling bikes, the shop earns around 35% of its revenue from servicing and repairs.

Over the last two years, sales of electric bikes (e-bikes) have grown quickly and now make up 40% of the shop's bike sales. E-bikes have batteries, motors and software that are very different from the traditional bikes the mechanics were trained to repair. Only one of the four mechanics has had any training on e-bikes, so customers often have to wait up to three weeks for an e-bike repair.

Marcus has noticed that some customers leave the shop without buying because sales assistants cannot answer their questions about battery range and motor power. Online reviews have started to mention "slow repairs" and "staff who don't know the products".

Marcus is considering paying for a manufacturer's e-bike course for all of his staff. The course costs £450 per person and takes two days, during which the shop would need to close its workshop.`;

const HARBOURSIDE_HOTEL = `The Harbourside Hotel is a 60-bedroom, family-owned hotel on the seafront in Torquay. It employs 48 staff, including receptionists, housekeepers, waiters and kitchen staff. Around half of its staff are seasonal workers who are employed from April to October.

At the moment, new staff receive informal training. They spend their first two shifts "shadowing" an experienced colleague and then work on their own. There is no written guide to the hotel's procedures, and each supervisor trains new staff in a slightly different way.

In the last 12 months, the hotel's rating on a popular review website has fallen from 4.6 to 4.1 stars. Common complaints include rooms not being ready at check-in, mistakes with restaurant orders and staff who are unsure how to deal with problems. Labour turnover reached 38% last year, and the hotel spent £14,000 advertising for and recruiting replacement staff.

The general manager, Helen Marsh, plans to introduce a formal training programme. Every new employee would complete a three-day induction, use a staff handbook and have a performance review with targets after six weeks. The programme would cost around £22,000 a year to run.`;

const GREENLEAF = `Greenleaf Garden Centres Ltd owns three garden centres in Somerset and employs 70 staff. The business sells plants, garden furniture and tools, and each site has a café. Its customers are mainly keen gardeners who expect staff to give expert advice.

Greenleaf has recently opened its third site and promoted six sales assistants to new supervisor roles. Many of these new supervisors have never managed people before. Staff at the new site say that rotas are often changed at short notice and that problems are not dealt with. Sales at the new site are 15% below forecast.

The managing director, Owen Price, has a training budget of £12,000 for this year and is considering two options to train the new supervisors.

Option 1: On-the-job training. Each new supervisor would work alongside one of Greenleaf's experienced store managers for four weeks, learning how to plan rotas, deal with staff problems and run the shop floor. There is no direct cost, but the store managers will have less time for their own work during this period.

Option 2: Off-the-job training. Each new supervisor would complete a recognised "First Line Manager" course at a local college, studying one day a week for ten weeks. The course costs £1,800 per person and leads to a qualification.`;

const APEX_HOME_CARE = `Apex Home Care Ltd provides care workers who visit elderly and disabled people in their own homes across Cornwall. It employs 85 care workers and has contracts with Cornwall Council and with private customers. Demand for home care is rising as the population ages, and Apex receives around 20 new enquiries every month.

Apex currently gives new care workers a one-day induction and then expects them to learn on the job. Experienced staff say they do not have time to support new starters. Last year Apex's labour turnover was 41%, which is higher than the industry average of 29%, and the business was criticised in an inspection report for "inconsistent standards of care".

The owner, Danielle Moss, is considering spending £60,000 a year on a formal training and development programme. This would include a five-day induction, a qualification in health and social care for every care worker, and regular performance reviews with targets. Care workers would be paid for the time they spend training, which means fewer hours are available for care visits.

Apex made a net profit of £95,000 last year. Danielle is also aware that a competitor has recently increased its hourly pay rate to £13.50, compared with Apex's £12.40.`;

// ------------------------------------------------------ Financial motivation

const SUNBEAM_SOLAR = `Sunbeam Solar Ltd sells and installs solar panels for homes in Devon and Cornwall. It employs 30 people, including eight sales advisers who visit customers' homes to give quotes. An average installation costs the customer £7,500.

At the moment, sales advisers are paid a fixed salary of £24,000 a year, however many sales they make. The sales manager has noticed that only around 22% of home visits lead to a sale, and that some advisers complete far fewer visits each week than others.

Demand for solar panels has increased because of high energy prices, and Sunbeam Solar wants to increase its number of installations by 30% next year. The directors are thinking about changing how sales advisers are paid, so that they receive a lower basic salary of £18,000 plus a commission of £150 for every installation they sell.`;

const RIVERSIDE_LOGISTICS = `Riverside Logistics Ltd is a parcel delivery business based in Bristol. It employs 120 delivery drivers, who are paid £12.20 an hour. Each driver is expected to deliver around 140 parcels a day.

Riverside's biggest customer is a large online retailer, which accounts for 55% of its revenue. The retailer has complained that 6% of Riverside's parcels are delivered late or to the wrong address, compared with an industry average of 3%. It has warned that it may move its contract to a competitor.

Fuel costs have risen sharply, and the managers have also noticed that some drivers take longer routes than necessary. Riverside made a net profit of £410,000 last year.

The operations director plans to introduce a monthly bonus scheme. Drivers who deliver at least 98% of their parcels on time and to the correct address would receive a bonus of £150 a month. Drivers who also keep fuel use below a set target would receive a further £50.`;

const TECHNEST = `TechNest Ltd is a software business in Plymouth that designs booking apps for restaurants and hairdressers. It was set up in 2019 and now employs 26 software developers. The average developer at TechNest earns £38,000 a year.

Skilled software developers are in short supply, and larger technology businesses in Bristol and London offer salaries of up to £50,000, often with the option of working from home. In the last year, six developers have left TechNest to join competitors. Each time a developer leaves, it costs TechNest about £8,000 to recruit and train a replacement, and projects are often delayed.

A staff survey showed that 70% of developers would like better benefits, such as private health care and extra holiday. TechNest's directors have a budget of around £50,000 a year to improve staff retention and are considering two options.

Option 1: Give every developer a 5% pay rise.

Option 2: Introduce a package of fringe benefits for every developer, including private health insurance, a free gym membership and five extra days of paid holiday a year.`;

const CROWN_MOTORS = `Crown Motors Ltd owns two car dealerships in Exeter and Taunton that sell new and used cars. It employs 14 sales executives, who are each paid a fixed salary of £27,000 a year.

Sales of new cars at Crown Motors have fallen by 12% over the last year. The sales manager believes that some sales executives are not doing enough to follow up enquiries from customers. At the same time, Crown Motors has an excellent reputation for customer service, and 45% of its sales come from repeat customers who trust the business not to pressure them.

The directors are considering changing how sales executives are paid. The new system would be a basic salary of £16,000 a year plus commission of 1% of the value of every car they sell. The average car sold by Crown Motors costs £24,000. The directors are also thinking about offering promotion to a new "senior sales executive" role for the best-performing staff.

Some experienced staff have said they are worried that their income will become less predictable and that staff might compete with each other for customers instead of working as a team.`;

// -------------------------------------------------- Non-financial motivation

const BLOOM_AND_STEM = `Bloom & Stem is a florist in Taunton that makes flowers for weddings, funerals and special occasions. The owner, Grace Ellis, employs five florists, several of whom have over ten years' experience.

At the moment, Grace makes all the decisions. She designs every arrangement herself and the florists follow her designs exactly. Wedding customers meet only Grace to discuss their orders.

Recently two experienced florists have said they feel bored and that their skills are not being used. Grace is also finding it hard to keep up with the number of orders, and is often working 60 hours a week. She is considering giving the florists more autonomy, so that they can meet customers, design arrangements and make decisions about their own orders.`;

const WESTCOUNTRY_FOODS = `Westcountry Foods Ltd makes ready meals and pies in a factory near Exeter that employs 210 production workers. Workers are each given one task, such as weighing ingredients, operating the pie-making machine or packing finished products, and they do the same task for their whole shift.

The work is repetitive, and the human resources manager is worried about low motivation. Absence rates have risen to 7% of working days, compared with 4% two years ago. The factory also has problems when workers are absent, because few people know how to do more than one job, and production lines sometimes have to stop.

Westcountry Foods has also had an increase in the number of workers reporting aches and strains from doing the same movements all day.

The managers are planning to introduce job rotation. Each production worker would be trained in four different tasks and would move between them every two hours. Training workers in the new tasks will take around three weeks, during which output is expected to fall by 10%.`;

const CLIFFSIDE_LEISURE = `Cliffside Leisure Centre is a privately owned leisure centre in Newquay with a swimming pool, a gym and sports halls. It employs 35 leisure assistants, who work as lifeguards, clean the facilities and help customers at reception.

The manager, Tom Hughes, is concerned about motivation. In a recent survey, 62% of leisure assistants said their jobs were "boring" and 55% said they had "no chance to develop". Several staff have qualifications in coaching that they do not use at work. Customer numbers at the gym have fallen by 8% this year, as a new budget gym has opened nearby.

Tom cannot afford to increase pay this year and is considering two options to improve motivation.

Option 1: Job enrichment. Leisure assistants would be given more responsibility, such as running their own fitness classes, planning swimming lessons for children and being in charge of a shift. Training would cost around £6,000.

Option 2: Job rotation. Leisure assistants would rotate between the pool, the gym, reception and cleaning each day, so that they have more variety in their work. This would cost very little to introduce.`;

const NOVA_CONNECT = `Nova Connect Ltd runs a customer service call centre in Plymouth for a broadband provider. It employs 180 call handlers, who are paid £11.90 an hour, slightly above the National Living Wage. Call handlers answer an average of 70 calls a day and are monitored closely by team leaders, who check how long each call takes.

Labour turnover is 48% a year and absence rates are high. In exit interviews, the most common reasons staff gave for leaving were "feeling like a number", "no say in how I do my job" and "pay". A local supermarket has recently started recruiting staff at £12.50 an hour.

Nova Connect's net profit has fallen from £1.2 million to £700,000 over two years, partly because of the cost of recruiting and training replacement staff. Customer satisfaction scores have also fallen.

The directors are considering introducing non-financial methods of motivation. These would include giving call handlers more autonomy to solve customers' problems without asking a team leader, job enrichment such as training experienced handlers to deal with complaints and coach new staff, and praise and recognition such as an "employee of the month" award.`;

// -------------------------------------------------------------- Recruitment

const TIDEWATER_MARINE = `Tidewater Marine Ltd builds and repairs small boats at a boatyard in Falmouth. It employs 40 people, most of whom are skilled boat builders.

The workshop manager is retiring next month, and the owners need to fill the role. One possible candidate is Leah Morgan, who has worked at Tidewater Marine for 12 years as a boat builder and is very popular with the rest of the team. However, Leah has never managed people or budgets before.

The owners know that Tidewater Marine has fallen behind its competitors in using new materials and computer-aided design. They are deciding whether to fill the workshop manager role internally or externally.`;

const PIXEL_FORGE = `Pixel Forge Studios Ltd is a video games developer in Bristol that employs 55 staff. Its most successful game, a puzzle game for mobile phones, has been downloaded 4 million times. Pixel Forge now plans to develop its first game for games consoles, which needs different skills and technology.

The business needs to recruit a new Head of Design to lead the console project. The directors have decided to recruit externally. They will advertise the job on specialist games industry websites and use a recruitment agency, which charges a fee of 20% of the first year's salary. The salary will be £70,000 a year.

Several of Pixel Forge's current designers had hoped to apply for the role. Two of them have worked for the business since it started in 2016.`;

const MOORLAND_BREWERY = `Moorland Brewery Ltd is a family-owned brewery on Dartmoor that makes beers for pubs, supermarkets and its own visitor centre. It employs 32 staff. Over the past three years, revenue has grown from £2.1 million to £3.4 million after it won a contract to supply a national supermarket chain.

The production manager has resigned, and the brewery needs a replacement. The new production manager will be responsible for meeting the supermarket's strict quality standards and for planning the move to a larger, more automated brewing line, which is due to be installed next year.

The owners are considering two options to fill the role.

Option 1: Recruit internally. The assistant production manager, Josh Carter, has worked at Moorland Brewery for eight years and knows the brewing process very well. He has applied for the role. He has never managed a large investment project.

Option 2: Recruit externally. Advertise the role nationally and use a specialist recruitment agency. This would cost around £9,000 and take about three months. The owners expect to attract applicants who have experience of large automated breweries.`;

const ELMWOOD_PET = `Elmwood Pet Supplies Ltd sells pet food and accessories through 12 shops in the South West and through its website. It plans to open six new shops next year in South Wales, an area where it has not traded before.

Each new shop will need a store manager. Elmwood's managing director, Priya Kaur, wants to fill these roles by promoting assistant managers from its existing shops. She believes this will motivate staff, because Elmwood has a policy of "growing our own managers". Elmwood's current assistant managers have an average of five years' experience with the business and all have been through its in-house management training.

However, the human resources manager has pointed out that promoting six assistant managers would leave six vacancies in existing shops that would then also need to be filled. Some managers would have to relocate to South Wales or travel long distances. Recruiting externally would cost around £4,000 per manager in advertising and interviews, and new managers would need about three months of training in Elmwood's systems.

Competition in the pet supplies market is strong, as large national chains and online retailers continue to expand.`;

export const HR_QUESTIONS: PracticeQuestion[] = [
  // ------------------------------------------------------------ Training
  {
    id: "t2-hr-training-explain",
    theme: 2,
    topic: TOPIC,
    section: TRAINING,
    type: "explain",
    marks: 3,
    question: "Explain one benefit to Pedal Point Cycles of training its staff to sell and repair e-bikes.",
    context: PEDAL_POINT,
    markScheme: [
      POINT_MARKED_NOTE,
      "Possible points, each developed with two linked steps:",
      "- Mechanics can repair e-bikes more quickly (1), which reduces waiting times from up to three weeks (1), so more repairs are completed and repair revenue, already 35% of revenue, increases (1).",
      "- Sales assistants have better product knowledge (1), so they can answer questions about battery range and motor power (1), meaning fewer customers leave without buying and sales of e-bikes increase (1).",
      "- Better customer service (1) leads to better online reviews (1), improving the shop's reputation and attracting new customers (1).",
      "- Staff feel valued and more confident (1), so motivation increases (1), reducing labour turnover and recruitment costs (1).",
    ].join("\n"),
  },
  {
    id: "t2-hr-training-analyse",
    theme: 2,
    topic: TOPIC,
    section: TRAINING,
    type: "analyse",
    marks: 6,
    question: "Analyse the impact on the Harbourside Hotel of introducing a formal training programme for its staff.",
    context: HARBOURSIDE_HOTEL,
    markScheme: [
      "Students should develop two chains of analysis applied to the Harbourside Hotel. No judgement is required. Credit negative as well as positive impacts.",
      "AO2: New staff currently only shadow a colleague for two shifts and each supervisor trains differently. The hotel's rating has fallen from 4.6 to 4.1 stars.",
      "AO3a: A three-day induction and staff handbook means every employee learns the same procedures, so rooms are more likely to be ready at check-in and fewer restaurant orders are wrong. This improves customer satisfaction and online ratings, attracting more bookings and increasing revenue.",
      "AO3a: Formal training and performance reviews may make staff feel more confident and valued, increasing motivation. This could reduce labour turnover from 38%, which would cut the £14,000 spent on recruitment each year.",
      "AO3a: The programme costs £22,000 a year, which increases costs and could reduce profit, especially if seasonal staff leave in October and the training has to be repeated each year.",
      "AO3a: Staff are not working with guests during their induction, so the hotel may need extra cover during busy periods, increasing wage costs.",
    ].join("\n"),
  },
  {
    id: "t2-hr-training-justify",
    theme: 2,
    topic: TOPIC,
    section: TRAINING,
    type: "justify",
    marks: 9,
    question: "Greenleaf Garden Centres is considering two options to train its new supervisors:\nOption 1: on-the-job training with an experienced store manager for four weeks\nOption 2: off-the-job training on a ten-week \"First Line Manager\" course at a local college.\nJustify which one of these two options Greenleaf Garden Centres should choose.",
    context: GREENLEAF,
    markScheme: [
      "Either option can be justified. Credit a well-supported case for either option equally.",
      "AO2: On-the-job training has no direct cost, while the college course would cost £10,800 for six supervisors (6 x £1,800), using 90% of the £12,000 training budget.",
      "AO2: The college course leads to a recognised qualification; on-the-job training is with Greenleaf's own experienced store managers.",
      "AO3a: On-the-job training means supervisors learn Greenleaf's own way of planning rotas and dealing with staff, so the problems at the new site, such as rotas changing at short notice, could be fixed quickly. This could help sales at the new site recover from 15% below forecast.",
      "AO3a: Off-the-job training means supervisors learn wider management skills from experts, which may make them more effective leaders and more motivated because they gain a qualification, reducing the risk that they leave.",
      "AO3b: However, on-the-job training takes the store managers away from their own work, which could reduce performance at the other two sites. Experienced managers may also pass on bad habits.",
      "AO3b: However, the college course takes ten weeks, one day a week, so supervisors are away from the shop floor and improvements at the new site will be slower. It also uses most of the training budget.",
      "Strong conclusions weigh up cost, speed and quality, and say what the decision depends on, e.g. how urgent the problems at the new site are, or whether store managers can spare the time.",
    ].join("\n"),
  },
  {
    id: "t2-hr-training-evaluate",
    theme: 2,
    topic: TOPIC,
    section: TRAINING,
    type: "evaluate",
    marks: 12,
    question: "Evaluate whether Apex Home Care should introduce a formal training and development programme for its care workers. You should use the information provided as well as your knowledge of business.",
    context: APEX_HOME_CARE,
    markScheme: [
      "Students should give a balanced argument applied to Apex Home Care and a supported judgement.",
      "AO2: Labour turnover is 41% compared with an industry average of 29%; the inspection report criticised inconsistent standards of care; the programme costs £60,000 a year against a net profit of £95,000.",
      "AO3a (for): A longer induction and a qualification would give care workers the skills and confidence to deliver consistent care, improving inspection results and protecting Apex's contracts with Cornwall Council.",
      "AO3a (for): Training and performance reviews show staff they are valued and give them a chance to develop, increasing motivation and reducing labour turnover, which cuts recruitment costs and gives customers the same carer more often.",
      "AO3a (for): Demand is rising (20 enquiries a month), so a reputation for high-quality care could help Apex win more private customers and grow revenue.",
      "AO3b (against): £60,000 is 63% of last year's net profit, so profit would fall sharply unless turnover falls and revenue grows.",
      "AO3b (against): Paid training time means fewer hours for care visits, so Apex may not be able to meet rising demand in the short term.",
      "AO3b (against): Staff may leave for the competitor paying £13.50 an hour regardless of training; trained staff may even be more attractive to competitors. Pay may be the bigger cause of turnover.",
      "Judgement: a strong answer reaches a clear decision and says what it depends on, e.g. whether turnover is caused mainly by lack of support or by pay, whether Apex can afford both training and a pay rise, or whether the risk of losing council contracts makes training essential.",
    ].join("\n"),
  },

  // ------------------------------------------------- Financial motivation
  {
    id: "t2-hr-financial-explain",
    theme: 2,
    topic: TOPIC,
    section: FINANCIAL,
    type: "explain",
    marks: 3,
    question: "Explain one benefit to Sunbeam Solar of paying its sales advisers commission.",
    context: SUNBEAM_SOLAR,
    markScheme: [
      POINT_MARKED_NOTE,
      "Possible points, each developed with two linked steps:",
      "- Commission rewards advisers for each sale (1), so they are motivated to make more home visits and convert more of them (currently only 22%) into sales (1), helping the business reach its target of 30% more installations and increasing revenue (1).",
      "- Pay is linked to performance (1), so labour costs rise only when sales rise (1), which protects profit if demand falls, as the basic salary is lower at £18,000 (1).",
      "- High-performing advisers can earn more than before (1), so they are more likely to stay with the business (1), reducing labour turnover and recruitment costs (1).",
    ].join("\n"),
  },
  {
    id: "t2-hr-financial-analyse",
    theme: 2,
    topic: TOPIC,
    section: FINANCIAL,
    type: "analyse",
    marks: 6,
    question: "Analyse the impact on Riverside Logistics of introducing a bonus scheme for its delivery drivers.",
    context: RIVERSIDE_LOGISTICS,
    markScheme: [
      "Students should develop two chains of analysis applied to Riverside Logistics. No judgement is required. Credit negative as well as positive impacts.",
      "AO2: 6% of parcels are late or misdelivered compared with an industry average of 3%; the online retailer is 55% of revenue; the bonus is £150 a month plus £50 for fuel targets; there are 120 drivers.",
      "AO3a: The bonus gives drivers a financial reason to deliver on time and to the right address, so the error rate should fall. This could keep the contract with the online retailer, protecting 55% of Riverside's revenue.",
      "AO3a: The extra £50 for fuel use encourages drivers to plan efficient routes, reducing fuel costs, which have risen sharply, and so improving profit.",
      "AO3a: If every driver earned the full £200 a month, the scheme would cost £288,000 a year (120 x £200 x 12), which is 70% of last year's net profit, so profit could fall unless the contract is kept and fuel savings are large.",
      "AO3a: Drivers may rush to hit the 98% target, which could increase accidents or poor customer service, damaging Riverside's reputation.",
    ].join("\n"),
  },
  {
    id: "t2-hr-financial-justify",
    theme: 2,
    topic: TOPIC,
    section: FINANCIAL,
    type: "justify",
    marks: 9,
    question: "TechNest is considering two options to improve the retention of its software developers:\nOption 1: give every developer a 5% pay rise\nOption 2: introduce a package of fringe benefits, including private health insurance, free gym membership and five extra days of paid holiday.\nJustify which one of these two options TechNest should choose.",
    context: TECHNEST,
    markScheme: [
      "Either option can be justified. Credit a well-supported case for either option equally.",
      "AO2: A 5% pay rise on an average salary of £38,000 is £1,900 per developer, about £49,400 for 26 developers, which uses nearly all of the £50,000 budget. Competitors pay up to £50,000. 70% of developers said they would like better benefits.",
      "AO3a: A pay rise directly increases income, which developers can use however they wish, so it may reduce the gap with competitors and persuade developers to stay. Fewer leavers saves about £8,000 per replacement and reduces project delays.",
      "AO3a: Fringe benefits respond to what 70% of staff said they wanted in the survey, so developers may feel listened to and valued, increasing loyalty. Extra holiday and health care may improve well-being and reduce absence.",
      "AO3b: However, a 5% rise still leaves TechNest's pay (around £39,900) well below the £50,000 offered elsewhere, so it may not be enough to stop developers leaving, and it is permanent and hard to remove.",
      "AO3b: However, fringe benefits may not suit every developer, e.g. some may not use a gym, and five extra days of holiday per developer reduces working time, which could delay projects further.",
      "Strong conclusions weigh up the evidence, e.g. the survey suggests benefits are valued, but the pay gap is large; the decision may depend on whether developers are leaving mainly for pay or for working conditions such as working from home.",
    ].join("\n"),
  },
  {
    id: "t2-hr-financial-evaluate",
    theme: 2,
    topic: TOPIC,
    section: FINANCIAL,
    type: "evaluate",
    marks: 12,
    question: "Evaluate whether Crown Motors should change the way it pays its sales executives to a basic salary plus commission. You should use the information provided as well as your knowledge of business.",
    context: CROWN_MOTORS,
    markScheme: [
      "Students should give a balanced argument applied to Crown Motors and a supported judgement.",
      "AO2: Current salary is £27,000; the new system is £16,000 plus 1% commission, which is £240 on an average £24,000 car. A sales executive would need to sell about 46 cars a year (£11,000 / £240) to earn the same as now. New car sales have fallen by 12%; 45% of sales come from repeat customers.",
      "AO3a (for): Commission links pay to performance, so sales executives are motivated to follow up enquiries and close more sales, which could reverse the 12% fall in sales and increase revenue.",
      "AO3a (for): Labour costs become partly variable, so if sales fall, Crown Motors pays less in wages, protecting profit.",
      "AO3a (for): High performers can earn more, and with promotion to senior sales executive, there is a clear reward for effort, helping to keep the best staff.",
      "AO3b (against): Staff may pressure customers into buying, damaging Crown Motors' reputation for customer service and losing repeat customers, who make up 45% of sales.",
      "AO3b (against): Income becomes less predictable, which may demotivate experienced staff or cause them to leave, increasing recruitment costs. Staff may compete for customers instead of working as a team.",
      "AO3b (against): The fall in sales may be caused by external factors, such as the economy or interest rates, rather than staff effort, so changing pay may not solve the problem.",
      "Judgement: a strong answer reaches a clear decision and says what it depends on, e.g. the cause of the fall in sales, whether commission could be combined with customer satisfaction targets, or whether a team bonus would protect teamwork.",
    ].join("\n"),
  },

  // --------------------------------------------- Non-financial motivation
  {
    id: "t2-hr-nonfinancial-explain",
    theme: 2,
    topic: TOPIC,
    section: NON_FINANCIAL,
    type: "explain",
    marks: 3,
    question: "Explain one benefit to Bloom & Stem of giving its florists more autonomy.",
    context: BLOOM_AND_STEM,
    markScheme: [
      POINT_MARKED_NOTE,
      "Possible points, each developed with two linked steps:",
      "- Florists can design their own arrangements (1), so they use their skills and feel trusted, increasing motivation (1), which makes them less likely to leave and reduces recruitment costs (1).",
      "- Florists can meet customers and make decisions themselves (1), so Grace no longer has to do everything and can handle more orders (1), increasing revenue and reducing her 60-hour weeks (1).",
      "- Experienced florists bring new ideas (1), creating a wider range of designs (1), which could attract more customers and improve the business's reputation (1).",
    ].join("\n"),
  },
  {
    id: "t2-hr-nonfinancial-analyse",
    theme: 2,
    topic: TOPIC,
    section: NON_FINANCIAL,
    type: "analyse",
    marks: 6,
    question: "Analyse the impact on Westcountry Foods of introducing job rotation for its production workers.",
    context: WESTCOUNTRY_FOODS,
    markScheme: [
      "Students should develop two chains of analysis applied to Westcountry Foods. No judgement is required. Credit negative as well as positive impacts.",
      "AO2: Workers do one repetitive task for a whole shift; absence has risen from 4% to 7%; production lines stop when workers are absent; there are 210 production workers; output is expected to fall by 10% during three weeks of training.",
      "AO3a: Moving between four tasks gives workers more variety, so the work is less boring and motivation may increase. This could reduce absence back towards 4%, improving productivity.",
      "AO3a: Workers will be multi-skilled, so when someone is absent another worker can cover their task. This means production lines do not have to stop, so orders are completed on time and customer relationships are protected.",
      "AO3a: Changing tasks every two hours means workers do not repeat the same movements all day, so fewer aches and strains should be reported, reducing absence and the risk of health and safety claims.",
      "AO3a: Training workers in new tasks reduces output by 10% for three weeks, which could lead to late orders and lower revenue in the short term. Workers may also be slower when they first switch tasks, and some may still see the tasks as equally repetitive.",
    ].join("\n"),
  },
  {
    id: "t2-hr-nonfinancial-justify",
    theme: 2,
    topic: TOPIC,
    section: NON_FINANCIAL,
    type: "justify",
    marks: 9,
    question: "Cliffside Leisure Centre is considering two options to improve the motivation of its leisure assistants:\nOption 1: job enrichment\nOption 2: job rotation.\nJustify which one of these two options Cliffside Leisure Centre should choose.",
    context: CLIFFSIDE_LEISURE,
    markScheme: [
      "Either option can be justified. Credit a well-supported case for either option equally.",
      "AO2: 62% of staff say their jobs are boring and 55% say they have no chance to develop; several have coaching qualifications they do not use; gym customer numbers have fallen by 8% since a budget gym opened; job enrichment costs about £6,000 and job rotation very little.",
      "AO3a: Job enrichment gives staff more responsibility, such as running fitness classes, so they use their coaching qualifications and feel they are developing. This should increase motivation and could also attract customers back with new classes, helping the centre compete with the budget gym.",
      "AO3a: Job rotation gives staff variety between the pool, gym, reception and cleaning, so their days are less boring. It costs very little, which matters because Tom cannot afford a pay rise, and it makes staff multi-skilled so shifts are easier to cover.",
      "AO3b: However, job enrichment costs £6,000 and not every assistant may want, or be able to handle, more responsibility.",
      "AO3b: However, job rotation only gives variety between tasks at the same level; it does not give staff the chance to develop, which 55% said was a problem, so motivation may only improve for a short time.",
      "Strong conclusions weigh up the evidence, e.g. job enrichment better matches the survey results and the need to win back gym customers, but depends on whether the centre can afford £6,000 at a time when customer numbers are falling.",
    ].join("\n"),
  },
  {
    id: "t2-hr-nonfinancial-evaluate",
    theme: 2,
    topic: TOPIC,
    section: NON_FINANCIAL,
    type: "evaluate",
    marks: 12,
    question: "Evaluate whether non-financial methods of motivation are the best way for Nova Connect to reduce its labour turnover. You should use the information provided as well as your knowledge of business.",
    context: NOVA_CONNECT,
    markScheme: [
      "Students should give a balanced argument applied to Nova Connect and a supported judgement.",
      "AO2: Labour turnover is 48%; exit interviews mention \"feeling like a number\", \"no say in how I do my job\" and \"pay\"; pay is £11.90 an hour compared with £12.50 at a local supermarket; net profit has fallen from £1.2 million to £700,000.",
      "AO3a (for): Autonomy addresses the complaint of having no say, so call handlers feel trusted and more motivated. Solving problems without asking a team leader could also speed up calls and improve customer satisfaction.",
      "AO3a (for): Job enrichment, such as handling complaints and coaching new staff, gives experienced handlers a chance to develop and makes the job less repetitive, so they are more likely to stay. Lower turnover reduces recruitment and training costs, helping profit recover.",
      "AO3a (for): Non-financial methods such as praise and an employee of the month award are cheap, which matters as profit has fallen by £500,000.",
      "AO3b (against): Pay was also a reason for leaving, and the supermarket pays 60p an hour more. Without a pay rise, staff may still leave for higher wages, so non-financial methods alone may not work.",
      "AO3b (against): Giving autonomy to new staff, when turnover is so high, may lead to mistakes and poorer customer service. Training staff for enriched roles also costs money.",
      "AO3b (against): Rewards such as employee of the month may motivate only a few people and could seem shallow if workers are still closely monitored on call times.",
      "Judgement: a strong answer reaches a clear decision and says what it depends on, e.g. that non-financial methods address two of the three main reasons for leaving and are affordable, but may need to be combined with a small pay increase to compete with the supermarket.",
    ].join("\n"),
  },

  // -------------------------------------------------------- Recruitment
  {
    id: "t2-hr-recruitment-explain",
    theme: 2,
    topic: TOPIC,
    section: RECRUITMENT,
    type: "explain",
    marks: 3,
    question: "Explain one drawback to Tidewater Marine of recruiting its new workshop manager internally.",
    context: TIDEWATER_MARINE,
    markScheme: [
      POINT_MARKED_NOTE,
      "Possible points, each developed with two linked steps:",
      "- No new ideas come into the business (1), so Tidewater Marine may not learn about new materials and computer-aided design (1), meaning it falls further behind competitors and loses customers (1).",
      "- The internal candidate may lack management experience, as Leah has never managed people or budgets (1), so she may need expensive training (1), or make costly mistakes in the meantime (1).",
      "- Promoting a boat builder creates another vacancy (1), which must also be filled, increasing recruitment costs (1) and reducing output until the replacement is trained (1).",
      "- Colleagues who were not chosen may feel resentful (1), lowering motivation (1) and productivity in the workshop (1).",
    ].join("\n"),
  },
  {
    id: "t2-hr-recruitment-analyse",
    theme: 2,
    topic: TOPIC,
    section: RECRUITMENT,
    type: "analyse",
    marks: 6,
    question: "Analyse the impact on Pixel Forge Studios of recruiting its new Head of Design externally.",
    context: PIXEL_FORGE,
    markScheme: [
      "Students should develop two chains of analysis applied to Pixel Forge Studios. No judgement is required. Credit negative as well as positive impacts.",
      "AO2: The console project needs different skills and technology; the agency fee is 20% of £70,000, which is £14,000; current designers, two of whom have been there since 2016, hoped to apply.",
      "AO3a: External recruitment widens the pool of applicants, so Pixel Forge can find someone with experience of console games. This should reduce the risk of the project failing and help the business grow beyond mobile games.",
      "AO3a: A new Head of Design brings fresh ideas and knowledge from other studios, which could make Pixel Forge's first console game more competitive and increase sales.",
      "AO3a: Recruiting externally is expensive (£14,000 agency fee plus advertising) and takes longer, which increases costs and could delay the start of the project.",
      "AO3a: Current designers who hoped for promotion may feel overlooked and demotivated, which could reduce productivity or cause experienced staff to leave, increasing labour turnover and recruitment costs.",
    ].join("\n"),
  },
  {
    id: "t2-hr-recruitment-justify",
    theme: 2,
    topic: TOPIC,
    section: RECRUITMENT,
    type: "justify",
    marks: 9,
    question: "Moorland Brewery is considering two options to fill the role of production manager:\nOption 1: recruit internally by promoting the assistant production manager\nOption 2: recruit externally by advertising nationally and using a specialist recruitment agency.\nJustify which one of these two options Moorland Brewery should choose.",
    context: MOORLAND_BREWERY,
    markScheme: [
      "Either option can be justified. Credit a well-supported case for either option equally.",
      "AO2: Josh has eight years' experience at the brewery but has never managed a large investment project; external recruitment costs about £9,000 and takes about three months; revenue has grown from £2.1 million to £3.4 million because of a supermarket contract with strict quality standards; a new automated line is due next year.",
      "AO3a: Promoting Josh is quicker and cheaper, so there is no long gap without a production manager. He already knows the brewing process and the staff, so quality standards for the supermarket can be maintained. Promotion may also motivate other staff, who see a chance to progress.",
      "AO3a: External recruitment could bring in someone with experience of large automated breweries, so the move to the new line is more likely to be planned well, reducing the risk of costly delays or production problems.",
      "AO3b: However, Josh has no experience of managing a large investment, so the new line could be installed late or badly, putting the supermarket contract at risk. His old role would also need to be filled.",
      "AO3b: However, external recruitment costs £9,000 and takes three months, during which there is no production manager while the brewery must meet strict quality standards. A new manager will not know the brewery's processes, and Josh may feel demotivated or leave.",
      "Strong conclusions weigh up the evidence, e.g. the size of the supermarket contract and the new line make experience important, but this depends on whether Josh could be trained or supported, or whether the three-month gap can be covered.",
    ].join("\n"),
  },
  {
    id: "t2-hr-recruitment-evaluate",
    theme: 2,
    topic: TOPIC,
    section: RECRUITMENT,
    type: "evaluate",
    marks: 12,
    question: "Evaluate whether Elmwood Pet Supplies should fill its six new store manager roles by recruiting internally. You should use the information provided as well as your knowledge of business.",
    context: ELMWOOD_PET,
    markScheme: [
      "Students should give a balanced argument applied to Elmwood Pet Supplies and a supported judgement.",
      "AO2: Six new shops in South Wales, where Elmwood has not traded before; assistant managers have an average of five years' experience and in-house management training; external recruitment costs about £4,000 per manager (£24,000 for six) plus three months' training; promoting six people creates six more vacancies.",
      "AO3a (for): Internal candidates already know Elmwood's systems, products and culture, so the new shops can be run to the same standard from day one, avoiding three months of training and helping the expansion succeed.",
      "AO3a (for): The \"growing our own managers\" policy shows staff there is a chance of promotion, increasing motivation and loyalty across all 12 shops, which reduces labour turnover.",
      "AO3a (for): Internal recruitment is cheaper than spending around £24,000 on external recruitment, and managers' abilities are already known, reducing the risk of a poor appointment.",
      "AO3b (against): Six vacancies are created in existing shops, which must also be filled, so total recruitment costs may not be lower and existing shops may perform worse in the meantime.",
      "AO3b (against): Managers may not want to relocate or travel long distances, which could reduce motivation or lead to them leaving. External managers from South Wales would know the local market and customers.",
      "AO3b (against): No new ideas come into the business at a time when competition from national chains and online retailers is strong.",
      "Judgement: a strong answer reaches a clear decision and says what it depends on, e.g. whether enough assistant managers are willing to relocate, or a mix of internal and external recruitment, such as promoting some managers and hiring local managers for the rest.",
    ].join("\n"),
  },
];
