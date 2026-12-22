export const tabs = {
  dsServices: "Analytics Services",
  dsTools: "Tools & Technologies",
  dsIndustries: "Industries",
  dsCases: "Case Studies",
};
export const parts = [
  ["services", "Our Data Science & Analytics Services", "dsServices"],
  ["outcomes", "What We Can Help You Achieve"],
  ["process", "Our Data Science Process"],
  ["tools", "Technologies & Tools We Use", "dsTools"],
  ["industries", "Industry-Specific Solutions", "dsIndustries"],
  ["cases", "Featured Projects & Case Studies", "dsCases"],
  ["why", "Why Choose Pixelgenix?"],
  ["faq", "Frequently Asked Questions"],
  ["cta", "Your Data Has More to Tell. Let's Discover It."],
];
export const charts = ["Trend", "Dashboard", "Forecast", "Distribution", "Clusters", "Pipeline"];
const defaults = {
  dsServices: [
    [
      "Data Analytics",
      "Find patterns in sales, orders and customer activity. Compare regions and channels to see what changed and where to investigate.",
    ],
    [
      "Business Intelligence",
      "Bring your most important metrics into one interactive dashboard. Drill down from a monthly report to an individual order.",
    ],
    [
      "Predictive Analytics",
      "Forecast demand, revenue and customer behavior. Compare scenarios and see how uncertainty changes your plans.",
    ],
    [
      "Data Visualization",
      "Turn complex datasets into maps, charts and reports that make comparisons clear to the people taking action.",
    ],
    [
      "Machine Learning Solutions",
      "Train and evaluate models on your data to recommend products, flag unusual activity or prioritize leads.",
    ],
    [
      "Data Engineering",
      "Build pipelines that collect, validate and organize data from your apps, spreadsheets and databases on a reliable schedule.",
    ],
  ].map(([title, description], i) => ({ id: "service-" + i, title, description, chart: charts[i] })),
  dsTools: Object.entries({
    Programming: ["Python", "R"],
    "Data Processing": ["Pandas", "NumPy"],
    Databases: ["MySQL", "PostgreSQL", "MongoDB"],
    Visualization: ["Power BI", "Tableau"],
    "Machine Learning": ["Scikit-learn", "TensorFlow"],
    "Big Data": ["Apache Spark"],
    Cloud: ["AWS", "Google Cloud", "Azure"],
  }).flatMap(([category, list]) =>
    list.map((title) => ({ category, title, id: "tool-" + title.toLowerCase().replace(/[^a-z]/g, "") })),
  ),
  dsIndustries: [
    [
      "E-commerce",
      "Which products belong together?",
      "Use shopping patterns to recommend related items, segment customers and forecast sales before the next promotion.",
    ],
    [
      "Healthcare",
      "Where do patients wait longest?",
      "Compare appointment volumes, arrival times and staffing across clinics using de-identified data to plan capacity.",
    ],
    [
      "Finance",
      "Which transactions need a closer look?",
      "Flag unusual activity for fraud review, compare risk across accounts and forecast cash flow under different scenarios.",
    ],
    [
      "Education",
      "Where do learners get stuck?",
      "Compare assessment results with lesson completion to identify difficult topics and plan extra learning support.",
    ],
    [
      "Retail",
      "Which shelves need restocking?",
      "Match store-level inventory with buying patterns and supplier lead times to prioritize replenishment.",
    ],
    [
      "Manufacturing",
      "When should equipment be serviced?",
      "Track output and machine readings to spot signs of wear and schedule maintenance around production.",
    ],
  ].map(([title, heading, description], i) => ({ id: "sector-" + i, title, heading, description })),
  dsCases: [
    [
      "Demand by store",
      "Retail",
      "Store managers needed to see which products might sell out before the next delivery.",
      "Combine daily sales, stock on hand and supplier lead times. Compare expected demand with the next delivery date and flag items for review.",
      "Python, PostgreSQL, Power BI",
    ],
    [
      "The second order",
      "E-commerce",
      "A growing order count made it hard to see whether new shoppers were coming back.",
      "Group buyers by first purchase month, track repeat orders and compare return patterns by channel and product category.",
      "Pandas, MySQL, Tableau",
    ],
    [
      "Equipment health",
      "Manufacturing",
      "Maintenance teams had to switch between sensor logs and service records to investigate downtime.",
      "Align machine readings with maintenance events. Surface unusual vibration patterns alongside production schedules for engineer review.",
      "Apache Spark, Scikit-learn, Azure",
    ],
  ].map(([title, category, description, solution, tech], i) => ({
    id: "example-" + i,
    title,
    category,
    description,
    solution,
    tech,
    example: String(i),
  })),
};
export const rows = (content, key) => (Array.isArray(content?.[key]) ? content[key] : defaults[key]);
export const goals = [
  [
    "Identify hidden opportunities",
    "Compare product demand with availability to find regions where people search but rarely buy.",
    "Demand by region",
  ],
  [
    "Understand customer behavior",
    "Follow visitors from discovery to checkout and see where they leave.",
    "Customer journey",
  ],
  [
    "Improve operational efficiency",
    "Compare processing times across teams to find the handoffs that hold up delivery.",
    "Processing time",
  ],
  [
    "Forecast sales and revenue",
    "Plan staffing and purchases around seasonal demand and a range of possible outcomes.",
    "Sales outlook",
  ],
  [
    "Reduce business risks",
    "Spot unusual transaction patterns early and prioritize the cases worth reviewing.",
    "Risk signals",
  ],
  [
    "Make data-driven decisions",
    "Compare performance against targets before deciding where to invest next.",
    "Performance vs target",
  ],
];
export const stages = [
  ["Data Collection", "Gather relevant records from your systems and agree on the business question."],
  ["Data Cleaning", "Remove duplicates, resolve missing values and standardize inconsistent formats."],
  ["Data Exploration", "Look for relationships, unusual records and patterns across groups."],
  ["Data Analysis", "Measure the differences that matter and check alternative explanations."],
  ["Model Development", "Train a model and test its predictions on data it has never seen."],
  ["Visualization", "Present the findings in a dashboard your team can explore."],
  ["Deployment", "Connect the output to your workflows and monitor how it performs."],
];
export const reasons = [
  ["Business goals first", "Start with a decision your team needs to make and define how to measure it."],
  ["A strategy for your data", "Choose sources and methods that fit your systems, people and budget."],
  ["Room to scale", "Build pipelines that can take on new datasets as your business grows."],
  ["Clear next steps", "Pair each finding with a practical action and explain the limits of the evidence."],
  ["Secure data management", "Plan access by role and limit the sensitive information used in reports."],
  ["End-to-end support", "Get help from the first data audit through deployment, training and maintenance."],
];
export const questions = [
  [
    "What is data science and business analytics?",
    "Business analytics explains what is happening in a business and why. Data science also uses statistical models and machine learning to estimate what may happen next.",
  ],
  [
    "How can data analytics help my business?",
    "It can show which channels bring returning customers, where costs rise or which items are likely to sell out. We start with the question most useful to your team.",
  ],
  [
    "What types of business data can you analyze?",
    "We can work with sales, inventory, CRM, finance, website events, surveys and operational records from authorized sources.",
  ],
  [
    "Can you create custom Power BI dashboards?",
    "Yes. We can connect your sources, define shared metrics and create filtered views for different teams.",
  ],
  [
    "Do you provide predictive analytics solutions?",
    "Yes. We check whether your historical data supports the forecast, compare models against a baseline and explain uncertainty.",
  ],
  [
    "Can you integrate analytics with existing software?",
    "We can connect supported databases, APIs, CRM and ERP systems or work with scheduled exports when direct access is unavailable.",
  ],
  [
    "How long does a data analytics project take?",
    "A dashboard built on clean records needs less preparation than a forecasting system with multiple sources. We agree on milestones after reviewing your data and scope.",
  ],
];
