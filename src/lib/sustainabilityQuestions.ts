import type { PracticeQuestion } from "./questions";

// Theme 2, 2.1.4 Ethics, the environment and business: a "Sustainability" set
// of 3, 6, 9 and 12-mark practice questions. Each has its own long, data-rich
// case study (fictional businesses written for MarkMyAnswer) and indicative
// content for the marker.

const TOPIC = "Growing the business";
const SECTION = "Sustainability";

const POINT_MARKED_NOTE =
  "Point-marked: 1 mark for identifying a relevant point (AO1) and up to 2 further marks for linked development (AO2/AO3a). Linking the answer to the business is good practice and should be credited, but any valid point developed in the same way can score full marks.";

// ------------------------------------------------------------- 3 marks

const DRIFTWOOD_COFFEE = `Driftwood Coffee Roasters Ltd was set up in 2018 by Ellie and Sam Trewin in a converted barn near St Ives, Cornwall. The business buys green coffee beans from farms in Colombia, Ethiopia and Brazil, roasts them in small batches and sells the roasted coffee in 250g bags. It employs 14 staff.

Driftwood sells through three channels:
- its own website and a monthly coffee subscription, which has 2,400 subscribers (45% of revenue)
- 60 independent cafés and farm shops in the South West (35% of revenue)
- its own café at the roastery, which is popular with tourists in the summer (20% of revenue)

Last year Driftwood's revenue was £1.3 million and its net profit was £96,000.

At the moment, Driftwood's coffee bags are made from layers of plastic and aluminium foil. They keep the coffee fresh for up to six months, but they cannot be recycled and most end up in landfill. Each bag costs Driftwood 18p. The business used around 310,000 bags last year.

In a survey of 800 subscribers, 72% said that they would like Driftwood to use "plastic-free or recyclable" packaging, and 31% said they would be prepared to pay up to 30p more per bag for it. Several subscribers have posted photographs on social media of a full bin of empty Driftwood bags, with comments such as "love the coffee, hate the waste". Two of Driftwood's café customers have said that they are reviewing their suppliers as part of their own plans to become more sustainable.

A packaging supplier has offered Driftwood home-compostable bags made from plant-based materials. These bags cost 34p each and keep coffee fresh for around three months. Ellie believes this would be long enough, as most subscription coffee is used within a month, but she is concerned about coffee sold through farm shops, where bags can sit on the shelf for longer.

Several of Driftwood's larger competitors, including a national coffee brand sold in supermarkets, have already switched to recyclable packaging and advertise this on the front of their bags. Sam has also noticed that the number of new subscribers has fallen from around 90 a month last year to around 55 a month this year.`;

// ------------------------------------------------------------- 6 marks

const SALTWAVE = `Saltwave Surfboards Ltd designs and makes surfboards in a workshop in Newquay. It was started in 2009 by former surf champion Josh Penrose and now employs 22 staff. Saltwave makes around 3,500 boards a year, which sell for between £450 and £800 each. It sells through its own shop, its website and 40 surf shops across the UK and Europe.

Like most surfboards, Saltwave's boards are made from a polyurethane foam core covered in fibreglass and a resin made from oil. These materials are cheap and easy to shape, but they cannot be recycled, and the process releases harmful fumes. Saltwave's workshop sends around 9 tonnes of foam and resin waste to landfill each year. Broken boards that customers throw away also end up in landfill, where they take hundreds of years to break down.

Many surfers care strongly about the ocean and the environment. A national surfing magazine recently published a survey showing that 64% of surfers would consider the environmental impact of a board when choosing which one to buy. An environmental pressure group that campaigns against ocean plastic has launched a campaign called "Clean Boards", which names surfboard brands that still use oil-based materials. Saltwave is one of the brands named on its website.

Josh is planning to change all of Saltwave's boards to sustainable materials over the next 18 months. The new boards would use:
- a core made from recycled foam, produced from old boards and packaging
- a plant-based resin made from vegetable oils
- a natural flax fibre cloth instead of fibreglass

The changes would have the following effects:
- the cost of materials for each board would increase from £95 to £140
- the new materials take longer to shape, so each board would take 6.5 hours to make, compared with 5 hours now
- the workshop would need £60,000 of new ventilation and shaping equipment
- the new boards would be around 10% lighter and, according to early tests, more resistant to damage

Josh also plans to offer a "board take-back" scheme, where customers can return their old Saltwave board when they buy a new one. The old boards would be broken down to make recycled foam. Saltwave would need to train its 14 board shapers to work with the new materials, which would take around four weeks. Several of the surf shops that stock Saltwave's boards have said that they want to sell more sustainable products, but one large retailer has warned that it will not accept a price rise of more than 5%.`;

// ------------------------------------------------------------- 9 marks

const HILLSIDE_DAIRY = `Hillside Dairy Ltd is a family-owned dairy farm in Devon that has been run by the Ashworth family for three generations. As well as selling milk, the business makes its own ice cream and yoghurt, which it sells to 120 farm shops, delis and independent supermarkets across the South West, and from its own farm shop and café. It employs 36 people.

Financial information for Hillside Dairy (last year):
- Revenue: £3.8 million
- Net profit: £240,000
- Energy costs: £310,000 (up from £170,000 three years ago)
- Cash available for investment: £280,000

Hillside's ice cream is sold in plastic tubs and its yoghurt in plastic pots with plastic lids. The business uses around 1.1 million plastic tubs and pots each year. Making ice cream and yoghurt also uses a lot of energy for pasteurising, freezing and cold storage, and the farm's milking machines and coolers run every day of the year.

The managing director, Rachel Ashworth, wants Hillside to become more sustainable. She has noticed that customers are increasingly asking about the business's environmental impact, and a local newspaper recently ran a story about the amount of plastic waste produced by food businesses in Devon. Two independent supermarkets that stock Hillside's products have set targets to reduce the plastic packaging on their shelves by 50% within three years. Hillside's products are already premium priced, and ice cream sales fell by 4% last year as customers reduced spending because of the rising cost of living.

Rachel has £280,000 available and is considering two options.

Option 1: Install solar panels and an anaerobic digester. Solar panels would be fitted on the roofs of the farm buildings, and an anaerobic digester would turn cow manure into biogas to generate electricity and heat. Together these would cost £275,000 and take nine months to install. They are expected to provide around 70% of the farm's energy needs and reduce energy costs by around £150,000 a year. Customers would not see any change to the products themselves.

Option 2: Switch all packaging to plastic-free alternatives. Ice cream would be sold in recyclable cardboard tubs and yoghurt in returnable glass jars, with customers paying a 30p deposit that they get back when they return the jar. New filling equipment would cost £90,000. The new packaging would add around £0.14 to the cost of each product, or £154,000 a year in total. Rachel thinks the change could be advertised on the front of every product and could help Hillside win new stockists. However, glass jars are heavier, which would increase delivery costs, and some farm shops have said they do not have space to store returned jars.`;

// ------------------------------------------------------------ 12 marks

const FRESHFIELDS = `FreshFields Food Stores Ltd is a regional chain of 48 convenience stores and supermarkets across Devon, Cornwall and Somerset. It was founded in 1972 and is still owned by the Hartley family. FreshFields employs 1,900 staff and positions itself as a "local" supermarket, selling a wide range of food from South West producers alongside well-known brands.

FreshFields' performance over the last three years:

Year | Revenue | Net profit | Market share in the South West
2024 | £412 million | £10.3 million | 6.1%
2025 | £421 million | £8.8 million | 5.8%
2026 | £428 million | £7.1 million | 5.4%

Competition has become stronger. Discount supermarkets have opened 14 new stores in the region since 2024, and large national supermarket chains have all published targets to reach "net zero" carbon emissions. Several of them now advertise their sustainability work heavily on television and social media.

The new chief executive, Daniel Hartley, has proposed a five-year sustainability plan called "FreshFields for the Future". The plan includes:
- removing all single-use plastic packaging from FreshFields' own-brand products by 2029
- installing refill stations in 30 stores, where customers can bring their own containers to buy items such as pasta, rice, cereals and cleaning products
- fitting solar panels and replacing old fridges with energy-efficient models in every store
- replacing the delivery lorry fleet of 60 vehicles with electric lorries
- paying a guaranteed minimum price to 200 local farmers and growers, so that they can afford to farm in a more sustainable way

The plan would cost an estimated £38 million over five years. Daniel expects the energy-efficient fridges and solar panels to reduce energy bills by around £3.5 million a year once they are all installed. FreshFields would need to borrow around £20 million to pay for the plan, at an interest rate of 6.5% a year.

A recent survey of 2,000 FreshFields shoppers found that:
- 68% said that a supermarket's environmental record was "important" or "very important" to them
- 41% said they would be willing to pay slightly higher prices for more sustainable products
- 57% said that price was the most important factor when choosing where to shop

An environmental pressure group recently gave FreshFields a rating of "D" in its annual supermarket sustainability league table, the lowest of any supermarket in the South West. The story was covered by local television and shared widely on social media.

Some members of the Hartley family are worried that the plan is too expensive at a time when profits are already falling. The finance director has warned that if the extra costs are passed on to customers, FreshFields could lose more market share to the discount supermarkets. However, Daniel argues that "doing nothing is the biggest risk of all", and that younger customers will increasingly choose to shop with businesses that share their values.`;

export const SUSTAINABILITY_QUESTIONS: PracticeQuestion[] = [
  {
    id: "t2-sustainability-explain",
    theme: 2,
    topic: TOPIC,
    section: SECTION,
    type: "explain",
    marks: 3,
    question: "Explain one benefit to Driftwood Coffee Roasters of switching to home-compostable coffee bags.",
    context: DRIFTWOOD_COFFEE,
    markScheme: [
      POINT_MARKED_NOTE,
      "Possible points, each developed with two linked steps:",
      "- Meets customer demand (1): 72% of subscribers want plastic-free or recyclable packaging (1), so more subscribers stay and new subscriptions, which have fallen from 90 to 55 a month, may increase, raising revenue (1).",
      "- Improves reputation / brand image (1): it stops negative social media posts about waste (1), so the business attracts more customers and builds loyalty (1).",
      "- Keeps café and farm shop customers (1): stockists are reviewing suppliers as part of their own sustainability plans (1), so Driftwood is less likely to lose the 35% of revenue that comes from them (1).",
      "- Competitive advantage / stays competitive (1): competitors already advertise recyclable packaging (1), so Driftwood can use it as a selling point and avoid losing customers to rivals (1).",
      "- Could charge a higher price (1): 31% would pay up to 30p more per bag (1), which could cover the extra 16p cost per bag and protect profit margins (1).",
      "Do not credit benefits to the environment alone (e.g. \"less landfill\") unless linked to a benefit for the business.",
    ].join("\n"),
  },
  {
    id: "t2-sustainability-analyse",
    theme: 2,
    topic: TOPIC,
    section: SECTION,
    type: "analyse",
    marks: 6,
    question: "Analyse the impact on Saltwave Surfboards of changing to sustainable materials for all of its surfboards.",
    context: SALTWAVE,
    markScheme: [
      "Students should develop two chains of analysis applied to Saltwave Surfboards. No judgement is required. Credit negative as well as positive impacts.",
      "AO2: Material cost per board rises from £95 to £140 (+£45, about 47%); each board takes 6.5 hours to make instead of 5 (30% longer); £60,000 of new equipment is needed; 64% of surfers consider environmental impact; Saltwave is named in the \"Clean Boards\" campaign; one large retailer will not accept a price rise above 5%.",
      "AO3a: Using recycled foam, plant-based resin and flax would meet the demands of environmentally aware surfers, so Saltwave could gain sales and attract new customers. Being removed from the pressure group's list would protect its brand image and reputation.",
      "AO3a: Surf shops want to sell more sustainable products, so Saltwave could win more stockists and increase revenue. Lighter, more damage-resistant boards may become a USP and allow a premium price.",
      "AO3a: Costs rise. Materials cost £45 more per board (about £157,500 a year on 3,500 boards) and £60,000 is needed for equipment, which will reduce profit margins unless prices rise. If prices rise by more than 5%, the large retailer may stop stocking the boards, reducing sales.",
      "AO3a: Each board takes 1.5 hours longer to make, so output may fall unless more shapers are employed, which increases wage costs. Four weeks of training also reduces output in the short term.",
      "AO3a: The take-back scheme could encourage repeat purchases and customer loyalty, and provides a cheap source of recycled foam, reducing waste sent to landfill and disposal costs.",
    ].join("\n"),
  },
  {
    id: "t2-sustainability-justify",
    theme: 2,
    topic: TOPIC,
    section: SECTION,
    type: "justify",
    marks: 9,
    question: "Hillside Dairy is considering two options to become more sustainable:\nOption 1: install solar panels and an anaerobic digester\nOption 2: switch all of its packaging to plastic-free alternatives.\nJustify which one of these two options Hillside Dairy should choose.",
    context: HILLSIDE_DAIRY,
    markScheme: [
      "Either option can be justified. Credit a well-supported case for either option equally.",
      "AO2: Option 1 costs £275,000 (almost all of the £280,000 available) and saves around £150,000 a year, so it pays back in under two years; energy costs have risen from £170,000 to £310,000. Option 2 costs £90,000 plus around £154,000 a year in extra packaging costs (about 64% of last year's £240,000 net profit); two stockists want to cut plastic by 50% within three years; ice cream sales fell 4% last year.",
      "AO3a (Option 1): Cutting energy costs by around £150,000 a year would increase net profit significantly, so Hillside would have more money to reinvest, and it protects the business from further rises in energy prices. Hillside would not need to raise its already premium prices at a time when customers are cutting back.",
      "AO3a (Option 2): Plastic-free packaging is visible to customers, so Hillside can use it as a selling point on every product, improving its brand image and helping it keep stockists that have plastic reduction targets and win new ones, increasing revenue.",
      "AO3b (Option 1): Customers do not see the change, so it does little to meet stockists' plastic targets or improve the brand on the shelf. It uses almost all of the cash available, leaving little for emergencies, and takes nine months to install before savings begin.",
      "AO3b (Option 2): Extra costs of £154,000 a year would cut profit sharply unless prices rise, but prices are already premium and sales have been falling. Heavier glass jars increase delivery costs, and some farm shops cannot store returned jars, so Hillside could lose some stockists.",
      "Strong conclusions weigh up the evidence and say what the decision depends on, e.g. Option 1 pays for itself quickly and could fund Option 2 later; or whether losing stockists that want less plastic is a bigger risk than higher energy costs; or whether customers would pay more for plastic-free products.",
    ].join("\n"),
  },
  {
    id: "t2-sustainability-evaluate",
    theme: 2,
    topic: TOPIC,
    section: SECTION,
    type: "evaluate",
    marks: 12,
    question: "Evaluate whether FreshFields Food Stores should introduce its \"FreshFields for the Future\" sustainability plan. You should use the information provided as well as your knowledge of business.",
    context: FRESHFIELDS,
    markScheme: [
      "Students should give a balanced argument applied to FreshFields Food Stores and a supported judgement.",
      "AO2: Net profit has fallen from £10.3 million to £7.1 million and market share from 6.1% to 5.4% although revenue has risen; the plan costs £38 million over five years, with £20 million borrowed at 6.5% (about £1.3 million interest a year); energy savings of around £3.5 million a year; 68% of shoppers say environmental record is important, 41% would pay slightly more, 57% say price matters most; pressure group rating of \"D\", the lowest in the South West; competitors have net zero targets and discount supermarkets have opened 14 stores.",
      "AO3a (for): The plan responds to customer demand and the poor pressure group rating, improving FreshFields' brand image and reputation. This could help it win back market share from national chains that already advertise their sustainability work.",
      "AO3a (for): Energy-efficient fridges and solar panels cut costs by around £3.5 million a year, which more than covers the interest on the loan and will increase profit in the long term.",
      "AO3a (for): Guaranteed prices for 200 local farmers support FreshFields' \"local\" positioning and secure a reliable supply of local products, which is a USP that discount supermarkets cannot easily copy.",
      "AO3a (for): Refill stations and plastic-free packaging may attract younger, environmentally aware customers who will shop there for many years, increasing long-term revenue.",
      "AO3b (against): £38 million is more than five times last year's net profit, and borrowing £20 million adds interest costs when profit is already falling, increasing financial risk.",
      "AO3b (against): 57% of shoppers say price is most important and only 41% would pay more, so if costs are passed on through higher prices FreshFields may lose more customers to the discount supermarkets.",
      "AO3b (against): Benefits take time: electric lorries and solar panels are rolled out over five years, so profit may fall further in the short term. Paying farmers a guaranteed minimum price may raise the cost of goods.",
      "AO3b (against): There is a trade-off between ethical/environmental aims and profit; family owners may disagree, causing conflict between stakeholders.",
      "Judgement: a strong answer reaches a clear decision and says what it depends on, e.g. whether the energy savings arrive quickly enough to offset loan interest, whether FreshFields can avoid raising prices, or whether the plan could be phased (e.g. energy-saving measures first, because they pay for themselves).",
    ].join("\n"),
  },
];
