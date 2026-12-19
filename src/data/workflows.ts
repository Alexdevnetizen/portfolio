import telegramMainJson from "../../public/downloads/telegram-bot.workflow.json";
import telegramSubJson from "../../public/downloads/telegram-bot-sub-workflow.workflow.json";
import indeedMainJson from "../../public/downloads/indeed-cfo-scraper.workflow.json";
import indeedSubJson from "../../public/downloads/subworkflow-sending-emails.workflow.json";
import complianceMainJson from "../../public/downloads/qualify-inbound-compliance-leads.workflow.json";
import complianceErrorJson from "../../public/downloads/lead-intake-error-handler.workflow.json";
import classifierJson from "../../public/downloads/message-classifier.workflow.json";

export type RawNode = {
  name: string;
  type: string;
  position: [number, number];
  parameters?: Record<string, unknown>;
};

export type RawTarget = { node: string; type: string; index: number };

export type RawWorkflow = {
  name: string;
  nodes: RawNode[];
  connections: Record<string, Record<string, RawTarget[][]>>;
};

export type NodeIcon =
  | "plane"
  | "funnel"
  | "download"
  | "mic"
  | "chat"
  | "cpu"
  | "layers"
  | "branch"
  | "bolt"
  | "clock"
  | "sliders"
  | "globe"
  | "table"
  | "mail"
  | "drive"
  | "slack"
  | "code"
  | "split"
  | "loop"
  | "search"
  | "braces"
  | "reply"
  | "webhook";

export type NodeMeta = {
  label?: string;
  sub?: string;
  icon?: NodeIcon;
  color?: string;
  desc?: string;
  params?: [string, string][];
  input?: string;
  /** Small display offset (in export units) when cards would collide on the canvas */
  dx?: number;
  dy?: number;
};

export type WorkflowFile = {
  id: string;
  /** Tab label, e.g. "Main workflow" */
  tab: string;
  /** Workflow name as exported */
  exportedName: string;
  /** Path under /public for download */
  download: string;
  raw: RawWorkflow;
  meta: Record<string, NodeMeta>;
  /** Original JSON node names, in walkthrough order */
  play: string[];
};

export type Automation = {
  slug: string;
  eyebrow: string;
  title: string;
  /** Short line for the home card */
  short: string;
  lede: string;
  facts: [string, string][];
  summary: string[];
  highlights: { title: string; body: string }[];
  credentials: string[];
  placeholders: [string, string][];
  importSteps: string[];
  sanitization: string;
  scopeNote?: string;
  /** Integration tags for chips */
  tags: string[];
  files: WorkflowFile[];
};

const TELEGRAM_COLORS = {
  telegram: "#229ed9",
  gray: "#697386",
  dark: "#1f1f1f",
  red: "#e03d5a",
  green: "#10a37f",
  purple: "#7c5cd6",
  tool: "#4caf7d",
  orange: "#ea8a3d",
};

const telegramFiles: WorkflowFile[] = [
  {
    id: "main",
    tab: "Main workflow",
    exportedName: "Telegram Bot",
    download: "/downloads/telegram-bot.workflow.json",
    raw: telegramMainJson as unknown as RawWorkflow,
    meta: {
      "Telegram Trigger": {
        sub: "new message",
        icon: "plane",
        color: TELEGRAM_COLORS.telegram,
        desc: "Fires on every incoming Telegram message. Text and voice notes both enter the workflow here.",
        params: [["Updates", "message"]],
        input: '{\n  "message": {\n    "chat": { "id": 0 },\n    "from": { "id": 0 },\n    "text": "What is BTC worth today?"\n  }\n}',
      },
      Switch: {
        sub: "voice or text?",
        icon: "funnel",
        color: TELEGRAM_COLORS.gray,
        desc: "Routes on one test: a voice mime_type means audio, which needs transcription. Otherwise the message is text and goes straight to the agent.",
        params: [
          ["Output 1 · Audio", "message.voice.mime_type exists"],
          ["Output 2 · Text", "message.voice.mime_type notExists"],
        ],
        input: '{\n  "message": {\n    "voice": { "mime_type": "audio/ogg", "file_id": "…" }\n  }\n}',
      },
      "Get a file": {
        sub: "download voice note",
        icon: "download",
        color: TELEGRAM_COLORS.telegram,
        desc: "Downloads the voice file from Telegram using the file_id and mime type carried in the message.",
        params: [
          ["Resource", "file"],
          ["File ID", "= {{ $json.message.voice.file_id }}"],
          ["Mime Type", "= {{ $json.message.voice.mime_type }}"],
        ],
      },
      "Transcribe audio or video": {
        label: "Transcribe audio",
        sub: "ElevenLabs speech-to-text",
        icon: "mic",
        color: TELEGRAM_COLORS.dark,
        desc: "Speech-to-text via ElevenLabs. The transcript becomes the agent's input on the voice path, so voice and text converge at the same node.",
        params: [
          ["Resource", "speech"],
          ["Operation", "speechToText"],
        ],
        input: "binary audio file\n(audio/ogg, from Telegram)",
      },
      "AI Agent": {
        sub: "answers · calls finance tool",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "The brain of the workflow. It receives the typed message or the transcript, answers general questions itself, and calls the finance_checker tool only when a question needs a price.",
        params: [
          ["Prompt", "= {{ message.text ?? transcript.text }}"],
          ["System message", "You are a personal assistant… For stock or Bitcoin tasks, use the finance_checker tool."],
        ],
        input: '{\n  "text": "How much is NVIDIA stock?"\n}',
      },
      "OpenAI Chat Model": {
        sub: "DeepSeek-V4.1-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        dx: -46,
        desc: "The language-model connection attached underneath the agent. The export uses an OpenAI-compatible model configured to DeepSeek-V4.1-Flash.",
        params: [["Model", "deepseek-ai/DeepSeek-V4.1-Flash-1017"]],
        input: "Connected to AI Agent\n(ai_languageModel)",
      },
      "Simple Memory": {
        sub: "20 messages · per user",
        icon: "layers",
        color: TELEGRAM_COLORS.purple,
        dx: 45,
        desc: "Rolling 20-message memory keyed by the sender's Telegram user ID, so follow-up questions keep context and users never share a conversation.",
        params: [
          ["Session key", "= {{ message.from.id }}"],
          ["Context window", "20"],
        ],
        input: "Connected to AI Agent\n(ai_memory)",
      },
      "finance_checker 1": {
        label: "finance_checker",
        sub: "tool → sub-workflow",
        icon: "branch",
        color: TELEGRAM_COLORS.tool,
        dx: 120,
        desc: "Exposes the finance sub-workflow as a callable tool, described in plain English so the agent knows when to use it. Switch to the sub-workflow tab to see the other end of this wire.",
        params: [
          ["Workflow", "Telegram bot sub workflow"],
          ["Description", "Look up BTC, NVIDIA (NVDA) and Alphabet (GOOGL) prices in USD"],
        ],
        input: "Connected to AI Agent\n(ai_tool)",
      },
      "Send a text message": {
        sub: "reply to the chat",
        icon: "plane",
        color: TELEGRAM_COLORS.telegram,
        desc: "Sends the agent's output back to the originating chat. The chat ID comes from the incoming message, so nothing personal is stored in the workflow.",
        params: [
          ["Chat ID", "= {{ message.chat.id }}"],
          ["Text", "= {{ $json.output }}"],
        ],
        input: '{\n  "output": "Bitcoin is trading at $…"\n}',
      },
    },
    play: [
      "Telegram Trigger",
      "Switch",
      "Get a file",
      "Transcribe audio or video",
      "OpenAI Chat Model",
      "Simple Memory",
      "AI Agent",
      "finance_checker 1",
      "Send a text message",
    ],
  },
  {
    id: "sub",
    tab: "Sub-workflow",
    exportedName: "Telegram bot sub workflow",
    download: "/downloads/telegram-bot-sub-workflow.workflow.json",
    raw: telegramSubJson as unknown as RawWorkflow,
    meta: {
      "When Executed by Another Workflow": {
        label: "Called by workflow",
        sub: "tool call arrives",
        icon: "bolt",
        color: "#ea4b71",
        desc: "Entry point of the sub-workflow. The agent's tool call is passed straight through to the first price lookup.",
        params: [["Input source", "passthrough"]],
        input: "{}  (agent tool call)",
      },
      "BTC to USD": {
        sub: "Alpha Vantage · rate",
        icon: "globe",
        color: TELEGRAM_COLORS.tool,
        desc: "First price call: the BTC/USD realtime exchange rate from Alpha Vantage.",
        params: [
          ["URL", "https://www.alphavantage.co/query"],
          ["function", "CURRENCY_EXCHANGE_RATE"],
          ["from → to", "BTC → USD"],
          ["apikey", "YOUR_ALPHA_VANTAGE_API_KEY"],
        ],
        input: "{}",
      },
      Wait: {
        sub: "pace the requests",
        icon: "clock",
        color: TELEGRAM_COLORS.gray,
        desc: "Paces the calls to stay inside Alpha Vantage's free-tier rate limit.",
        params: [["Wait", "as configured"]],
        input: '{ "Realtime Currency Exchange Rate": { … } }',
      },
      "NVIDA stock": {
        label: "NVIDIA stock",
        sub: "Alpha Vantage · global quote",
        icon: "globe",
        color: TELEGRAM_COLORS.tool,
        desc: "Second price call: NVIDIA's latest global quote.",
        params: [
          ["function", "GLOBAL_QUOTE"],
          ["symbol", "NVDA"],
          ["apikey", "YOUR_ALPHA_VANTAGE_API_KEY"],
        ],
        input: '{ "Global Quote": { "05. price": "…" } }',
      },
      Wait1: {
        label: "Wait",
        sub: "pace the requests",
        icon: "clock",
        color: TELEGRAM_COLORS.gray,
        desc: "Second pacing wait before the final quote call.",
        params: [["Wait", "as configured"]],
        input: '{ "Global Quote": { … } }',
      },
      ALPHABET: {
        label: "Alphabet",
        sub: "Alpha Vantage · global quote",
        icon: "globe",
        color: TELEGRAM_COLORS.tool,
        desc: "Third price call: Alphabet's latest global quote.",
        params: [
          ["function", "GLOBAL_QUOTE"],
          ["symbol", "GOOGL"],
          ["apikey", "YOUR_ALPHA_VANTAGE_API_KEY"],
        ],
        input: '{ "Global Quote": { "05. price": "…" } }',
      },
      "Edit Fields": {
        sub: "three named prices",
        icon: "sliders",
        color: TELEGRAM_COLORS.orange,
        desc: "Pulls the three prices out of Alpha Vantage's nested responses into clean named fields and returns them to the agent.",
        params: [
          ["BTC to USD price", "= ['Realtime Currency Exchange Rate']['5. Exchange Rate']"],
          ["NVIDA to USD price", "= ['Global Quote']['05. price']"],
          ["ALPHABET to USD price", "= ['Global Quote']['05. price']"],
        ],
        input: '{\n  "BTC to USD price": "…",\n  "NVIDA to USD price": "…",\n  "ALPHABET to USD price": "…"\n}',
      },
    },
    play: [
      "When Executed by Another Workflow",
      "BTC to USD",
      "Wait",
      "NVIDA stock",
      "Wait1",
      "ALPHABET",
      "Edit Fields",
    ],
  },
];

const indeedFiles: WorkflowFile[] = [
  {
    id: "main",
    tab: "Main workflow",
    exportedName: "Indeed CFO Scraper",
    download: "/downloads/indeed-cfo-scraper.workflow.json",
    raw: indeedMainJson as unknown as RawWorkflow,
    meta: {
      "When clicking ‘Execute workflow’": {
        label: "Manual trigger",
        sub: "run on demand",
        icon: "bolt",
        color: "#ea4b71",
        desc: "Starts the run by hand, so you can test a small batch before paying for a larger scrape.",
        params: [["Trigger", "Manual"]],
        input: "No input. Start node.",
      },
      "HTTP Request": {
        label: "Apify Indeed scraper",
        sub: "POST · Apify actor",
        icon: "search",
        color: "#4caf7d",
        desc: "Calls the Apify Indeed scraper actor for CFO roles in the US and returns the dataset of listings.",
        params: [
          ["Method", "POST"],
          ["Actor", "misceres~indeed-scraper"],
          ["Query", "CFO · US · 20 items"],
          ["Token", "YOUR_APIFY_TOKEN"],
        ],
        input: "{}",
      },
      "Split Out": {
        sub: "one company per item",
        icon: "split",
        color: TELEGRAM_COLORS.gray,
        desc: "Splits the scraped dataset into one item per company, keeping the company and description fields.",
        params: [["Field to split out", "company, description"]],
      },
      "Loop Over Items": {
        sub: "process in batches",
        icon: "loop",
        color: TELEGRAM_COLORS.gray,
        desc: "Processes companies in batches. The loop path evaluates each company; when no items remain, the done path runs the email sub-workflow.",
        params: [["Batch size", "as configured"]],
      },
      "Basic LLM Chain": {
        label: "Evaluate company",
        sub: "LLM · structured output",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "Reads each company description and evaluates how well it matches the configured target profile, returning a structured JSON verdict.",
        params: [
          ["Input", "{{ $json.description }}"],
          ["Output parser", '{ "evaluation": "" }'],
        ],
      },
      "OpenAI Chat Model": {
        label: "Evaluation model",
        sub: "zai-org/GLM-5.3-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        dx: -40,
        desc: "Language-model connection for the company evaluation chain. The export uses an OpenAI-compatible model configured to GLM-5.3-Flash.",
        params: [["Model", "zai-org/GLM-5.3-Flash"]],
        input: "Connected to Basic LLM Chain\n(ai_languageModel)",
      },
      "Structured Output Parser": {
        label: "Output parser",
        sub: "evaluation JSON",
        icon: "braces",
        color: TELEGRAM_COLORS.gray,
        dx: 37,
        desc: "Forces the evaluation chain to return a JSON object with an evaluation field.",
        params: [["Schema example", '{ "evaluation": "" }']],
        input: "Connected to Basic LLM Chain\n(ai_outputParser)",
      },
      If: {
        label: "Matches target?",
        sub: "evaluation filter",
        icon: "funnel",
        color: TELEGRAM_COLORS.gray,
        desc: "Keeps companies whose evaluation matches the configured target. Unmatched companies skip to Edit Fields1 and return to the loop.",
        params: [
          ["True", "Brave Search"],
          ["False", "Edit Fields1 → Loop"],
        ],
      },
      "Brave Search": {
        sub: "find company website",
        icon: "search",
        color: "#fb542b",
        desc: "Searches the web for the company's website using its name as the query.",
        params: [
          ["Query", "= {{ $('Split Out').item.json.company }}"],
          ["Additional parameters", "as configured"],
        ],
      },
      "Company Website Chain": {
        label: "Find website URL",
        sub: "LLM · structured output",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "Reads the Brave Search result JSON and extracts the company's most likely website URL as structured JSON.",
        params: [
          ["Input", "Company name + Brave Search results"],
          ["Output parser", '{ "website": "" }'],
        ],
      },
      "OpenAI Chat Model2": {
        label: "Website model",
        sub: "zai-org/GLM-5.3-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        dx: 70,
        desc: "Language-model connection for the website-finding chain.",
        params: [["Model", "zai-org/GLM-5.3-Flash"]],
        input: "Connected to Company Website Chain\n(ai_languageModel)",
      },
      "Company Website Output Parser": {
        label: "Output parser",
        sub: "website JSON",
        icon: "braces",
        color: TELEGRAM_COLORS.gray,
        dx: 115,
        desc: "Forces the website chain to return a JSON object with a website field.",
        params: [["Schema example", '{ "website": "" }']],
        input: "Connected to Company Website Chain\n(ai_outputParser)",
      },
      If1: {
        label: "Website found?",
        sub: "route to scraping",
        icon: "funnel",
        color: TELEGRAM_COLORS.gray,
        desc: "Continues to website scraping when a website was found; otherwise sends the item to Edit Fields and back into the loop.",
        params: [
          ["True", "Company website Scrapping"],
          ["False", "Edit Fields → Loop"],
        ],
      },
      "Company website Scrapping": {
        label: "Scrape website",
        sub: "GET homepage",
        icon: "globe",
        color: "#4caf7d",
        desc: "Fetches the company homepage HTML using the website URL returned by the previous chain.",
        params: [["URL", "= {{ $('Company Website Chain').item.json.output.website }}"]],
      },
      "Find Contact Pages": {
        label: "Find contact pages",
        sub: "Code · parse HTML",
        icon: "code",
        color: TELEGRAM_COLORS.gray,
        desc: "Runs once per item to find candidate contact and about page URLs in the homepage HTML, keeping the company name and description for later steps.",
        params: [["Mode", "runOnceForEachItem"], ["Output", "candidateUrls"]],
      },
      "Split Contact URLs": {
        label: "Split contact URLs",
        sub: "one URL per item",
        icon: "split",
        color: TELEGRAM_COLORS.gray,
        desc: "Turns the list of candidate contact URLs into individual items to fetch.",
        params: [["Field to split out", "candidateUrls"]],
      },
      "Fetch Contact Page": {
        label: "Fetch contact page",
        sub: "GET each URL",
        icon: "globe",
        color: "#4caf7d",
        desc: "Fetches each candidate contact page.",
        params: [["URL", "= {{ $json.candidateUrls }}"]],
      },
      "Collect Emails": {
        label: "Extract emails",
        sub: "Code · regex + junk filter",
        icon: "code",
        color: TELEGRAM_COLORS.gray,
        desc: "Runs a regex over the fetched page HTML, filters out junk addresses such as image files, scripts, tracking domains and example.com, and collects candidate emails.",
        params: [["Output", "candidate emails per company"]],
      },
      "Company Email Chain": {
        label: "Pick the best email",
        sub: "LLM · structured output",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "Given the company, website and the addresses actually extracted from its pages, the LLM picks the best contact email and returns structured JSON.",
        params: [["Output parser", '{ "email": "" }']],
      },
      "OpenAI Chat Model1": {
        label: "Email model",
        sub: "zai-org/GLM-5.3-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        dx: -40,
        desc: "Language-model connection for the email-picking chain.",
        params: [["Model", "zai-org/GLM-5.3-Flash"]],
        input: "Connected to Company Email Chain\n(ai_languageModel)",
      },
      "Company Email Output Parser": {
        label: "Output parser",
        sub: "email JSON",
        icon: "braces",
        color: TELEGRAM_COLORS.gray,
        dx: 37,
        desc: "Forces the email chain to return a JSON object with an email field.",
        params: [["Schema example", '{ "email": "" }']],
        input: "Connected to Company Email Chain\n(ai_outputParser)",
      },
      "Append row in sheet": {
        label: "Append row to sheet",
        sub: "Google Sheets · append",
        icon: "table",
        color: "#0f9d58",
        desc: "Adds a prospect row to the Google Sheet with the company email, website, name and description.",
        params: [
          ["Operation", "append"],
          ["Document", "YOUR_GOOGLE_SHEET_ID"],
          ["Sheet", "gid=0"],
          ["Columns", "Company Email, Website, Name, Description"],
        ],
      },
      "Edit Fields": {
        sub: "pass-through",
        icon: "sliders",
        color: TELEGRAM_COLORS.orange,
        desc: "Passes items that were skipped or finished back into the loop so the batch can continue.",
        params: [["Options", "{}"]],
      },
      "Edit Fields1": {
        label: "Edit Fields (skip)",
        sub: "pass-through",
        icon: "sliders",
        color: TELEGRAM_COLORS.orange,
        dx: -95,
        desc: "Passes companies that did not match the target evaluation back into the loop.",
        params: [["Options", "{}"]],
      },
      "Execute Workflow": {
        label: "Run email workflow",
        sub: "hand off prospect sheet",
        icon: "bolt",
        color: "#ea4b71",
        desc: "When the loop finishes, executes the email-drafting sub-workflow that reads new rows, writes personalised emails and creates Gmail drafts.",
        params: [
          ["Workflow", "Subworkflow Sending Emails"],
          ["Re-select after import", "yes"],
        ],
      },
    },
    play: [
      "When clicking ‘Execute workflow’",
      "HTTP Request",
      "Split Out",
      "Loop Over Items",
      "Basic LLM Chain",
      "If",
      "Brave Search",
      "Company Website Chain",
      "If1",
      "Company website Scrapping",
      "Find Contact Pages",
      "Split Contact URLs",
      "Fetch Contact Page",
      "Collect Emails",
      "Company Email Chain",
      "Append row in sheet",
      "Edit Fields",
      "Execute Workflow",
    ],
  },
  {
    id: "sub",
    tab: "Email sub-workflow",
    exportedName: "Subworkflow Sending Emails",
    download: "/downloads/subworkflow-sending-emails.workflow.json",
    raw: indeedSubJson as unknown as RawWorkflow,
    meta: {
      "When Executed by Another Workflow": {
        label: "Called by workflow",
        sub: "prospect sheet hand-off",
        icon: "bolt",
        color: "#ea4b71",
        desc: "Entry point for the email sub-workflow. It starts when the scraper's loop finishes.",
        params: [["Input source", "passthrough"]],
        input: "{}  (called from Execute Workflow)",
      },
      "Get row(s) in sheet": {
        label: "Get rows from sheet",
        sub: "Google Sheets · read",
        icon: "table",
        color: "#0f9d58",
        desc: "Reads prospect rows that still need an email from the Google Sheet.",
        params: [
          ["Document", "YOUR_GOOGLE_SHEET_ID"],
          ["Filter", "Email Delivered not set (as configured)"],
          ["Sheet", "gid=0"],
        ],
      },
      "Loop Over Items": {
        sub: "one prospect at a time",
        icon: "loop",
        color: TELEGRAM_COLORS.gray,
        desc: "Loops over the rows so each prospect gets its own draft, then updates the row and returns for the next one.",
        params: [["Loop", "over rows from the sheet"]],
      },
      "Basic LLM Chain": {
        label: "Write the email",
        sub: "LLM · subject + body",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "Gives the model the company name, job description and prospect details, and asks for a personalised subject and message as structured JSON.",
        params: [["Input", "Company name + job description"],
          ["Output parser", '{ "email_subject": "", "email_message": "" }'],
        ],
      },
      "OpenAI Chat Model": {
        label: "Email model",
        sub: "zai-org/GLM-5.3-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        dx: -22,
        desc: "Language-model connection for the drafting chain.",
        params: [["Model", "zai-org/GLM-5.3-Flash"]],
        input: "Connected to Basic LLM Chain\n(ai_languageModel)",
      },
      "Structured Output Parser": {
        sub: "subject + message JSON",
        icon: "braces",
        color: TELEGRAM_COLORS.gray,
        dx: 21,
        desc: "Forces the drafting chain to return email_subject and email_message as JSON fields.",
        params: [["Schema example", '{ "email_subject": "", "email_message": "" }']],
        input: "Connected to Basic LLM Chain\n(ai_outputParser)",
      },
      "Create a draft": {
        label: "Create Gmail draft",
        sub: "Gmail · draft",
        icon: "mail",
        color: "#ea4335",
        desc: "Creates a Gmail draft addressed to the prospect with the generated subject and message. It never sends on its own.",
        params: [
          ["Resource", "draft"],
          ["To", "= {{ Company Email }}"],
          ["Subject", "= {{ $json.output.email_subject }}"],
          ["Body", "= {{ $json.output.email_message }}"],
        ],
      },
      "Update row in sheet": {
        label: "Mark row handled",
        sub: "Google Sheets · update",
        icon: "table",
        color: "#0f9d58",
        desc: "Updates the row in Google Sheets so the same prospect is not drafted twice.",
        params: [
          ["Operation", "update"],
          ["Document", "YOUR_GOOGLE_SHEET_ID"],
          ["Sheet", "gid=0"],
        ],
      },
    },
    play: [
      "When Executed by Another Workflow",
      "Get row(s) in sheet",
      "Loop Over Items",
      "OpenAI Chat Model",
      "Structured Output Parser",
      "Basic LLM Chain",
      "Create a draft",
      "Update row in sheet",
    ],
  },
];

const complianceFiles: WorkflowFile[] = [
  {
    id: "main",
    tab: "Lead intake workflow",
    exportedName: "Qualify inbound compliance leads",
    download: "/downloads/qualify-inbound-compliance-leads.workflow.json",
    raw: complianceMainJson as unknown as RawWorkflow,
    meta: {
      "Lead intake webhook": {
        sub: "POST /webhook/lead-intake",
        icon: "webhook",
        color: "#8b5cf6",
        desc: "Public webhook that receives form submissions as JSON. The node responds through separate Respond nodes, which allows different status codes per path.",
        params: [
          ["Method", "POST"],
          ["Path", "lead-intake"],
          ["Response mode", "responseNode"],
          ["Allowed origins", "http://localhost:8000, http://127.0.0.1:8000"],
        ],
        input: '{\n  "body": {\n    "email": "lead@clinic.com",\n    "consent": true,\n    "submission_id": "…"\n  }\n}',
      },
      "Check email and consent": {
        label: "Validate lead",
        sub: "validation + honeypot",
        icon: "funnel",
        color: TELEGRAM_COLORS.gray,
        desc: "Checks that a work email and consent are present, and drops bot submissions. Invalid input exits early to a 422 response.",
        params: [
          ["True", "Normalize lead"],
          ["False", "Respond 422 invalid input"],
        ],
      },
      "Normalize lead": {
        sub: "clean fields + UTM",
        icon: "sliders",
        color: TELEGRAM_COLORS.orange,
        desc: "Cleans and normalizes the incoming fields into the shape the Python scoring service expects, including the submission ID and attribution data.",
        params: [["Mode", "manual mapping of lead fields"]],
      },
      "Qualify lead in Python": {
        label: "Qualify in Python",
        sub: "FastAPI scoring call",
        icon: "globe",
        color: "#4caf7d",
        desc: "Sends the normalized lead to the Python FastAPI service, which performs dedupe, rule scoring, LLM qualification and persistence. The success output carries the tier, queue and lead ID; errors take the second output.",
        params: [
          ["Method", "POST"],
          ["URL", "http://host.docker.internal:8000/v1/leads/qualify"],
          ["Body", "= {{ JSON.stringify($json) }}"],
        ],
      },
      "Route by queue": {
        sub: "sales queues vs nurture",
        icon: "funnel",
        color: TELEGRAM_COLORS.gray,
        desc: "Routes the scored lead by its queue. Hot, normal and enterprise go to sales alerts; nurture and disqualified get a polite 200 without an alert.",
        params: [
          ["Output 1–3", "hot / normal / enterprise → Alert sales in Slack"],
          ["Output 4", "nurture / disqualified → Respond 200 nurture"],
        ],
      },
      "Respond 422 invalid input": {
        label: "Respond 422",
        sub: "JSON error response",
        icon: "reply",
        color: "#8b5cf6",
        desc: "Returns 422 with a short error message when the email or consent check fails.",
        params: [
          ["Status", "422"],
          ["Body", '{ "ok": false, "error": "A work email and consent are required." }'],
        ],
      },
      "Store failed submission": {
        label: "Log failed lead",
        sub: "Data Table · failures",
        icon: "table",
        color: TELEGRAM_COLORS.gray,
        desc: "Records the submission in the intake_failures Data Table when the Python scoring call fails, so the lead can be reviewed later.",
        params: [
          ["Target", "intake_failures Data Table"],
          ["Columns", "submission_id, payload, error, created_at"],
        ],
      },
      "Respond 202 scoring unavailable": {
        label: "Respond 202",
        sub: "queued for review",
        icon: "reply",
        color: "#8b5cf6",
        desc: "Tells the caller the lead was received even though scoring is temporarily unavailable, so the form submission never needs to be repeated.",
        params: [
          ["Status", "202"],
          ["Body", '{ "ok": true, "accepted": true, "error": "Lead received. Scoring is temporarily unavailable and the submission is queued for review." }'],
        ],
      },
      "Alert sales in Slack": {
        sub: "Slack · sales channel",
        icon: "slack",
        color: "#4a154b",
        desc: "Posts a formatted alert with the lead tier and details to the sales channel in Slack.",
        params: [
          ["Channel", "sales-leads"],
          ["Message", "tier + lead details"],
        ],
      },
      "Email sales": {
        sub: "SMTP alert",
        icon: "mail",
        color: TELEGRAM_COLORS.gray,
        desc: "Sends an email alert with the qualified lead's details to the sales inbox.",
        params: [
          ["From", "YOUR_EMAIL@example.com"],
          ["To", "YOUR_EMAIL@example.com"],
          ["Subject", "= {{ tier }} lead: {{ lead details }}"],
        ],
      },
      "Respond 200 qualified": {
        label: "200 qualified",
        sub: "lead_id + tier",
        icon: "reply",
        color: "#8b5cf6",
        desc: "Returns 200 with the lead ID and tier once sales has been alerted.",
        params: [
          ["Status", "200"],
          ["Body", '{ "ok": true, "lead_id": "…", "tier": "…" }'],
        ],
      },
      "Respond 200 nurture": {
        label: "200 nurture",
        sub: "accepted · no alert",
        icon: "reply",
        color: "#8b5cf6",
        desc: "Returns 200 for nurture and disqualified leads without alerting sales.",
        params: [
          ["Status", "200"],
          ["Body", '{ "ok": true, "accepted": true, "lead_id": "…", "tier": "…" }'],
        ],
      },
    },
    play: [
      "Lead intake webhook",
      "Check email and consent",
      "Normalize lead",
      "Qualify lead in Python",
      "Route by queue",
      "Alert sales in Slack",
      "Email sales",
      "Respond 200 qualified",
    ],
  },
  {
    id: "error",
    tab: "Error workflow",
    exportedName: "Lead intake error handler",
    download: "/downloads/lead-intake-error-handler.workflow.json",
    raw: complianceErrorJson as unknown as RawWorkflow,
    meta: {
      "When the lead workflow fails": {
        label: "On workflow failure",
        sub: "Error Trigger",
        icon: "bolt",
        color: "#ea4b71",
        desc: "Error Trigger node. It fires when the lead-intake workflow itself fails and receives the failed execution's details.",
        params: [["Trigger", "Error Trigger"]],
        input: "Failed execution payload\nfrom n8n",
      },
      "Store workflow failure": {
        label: "Log workflow failure",
        sub: "Data Table · failures",
        icon: "table",
        color: TELEGRAM_COLORS.gray,
        desc: "Writes the failed execution's submission ID, payload and error into the intake_failures Data Table.",
        params: [
          ["Target", "intake_failures Data Table"],
          ["submission_id", "= {{ $json.execution?.id ?? '' }}"],
        ],
      },
    },
    play: ["When the lead workflow fails", "Store workflow failure"],
  },
];

const classifierFiles: WorkflowFile[] = [
  {
    id: "main",
    tab: "Message classifier",
    exportedName: "Message classifier",
    download: "/downloads/message-classifier.workflow.json",
    raw: classifierJson as unknown as RawWorkflow,
    meta: {
      "Gmail Trigger": {
        sub: "unread · every 5 min",
        icon: "mail",
        color: "#ea4335",
        desc: "Polls the Gmail inbox every five minutes for unread messages and passes each new one downstream.",
        params: [
          ["Poll", "every 5 minutes"],
          ["Filter", "unread"],
        ],
        input: '{\n  "id": "…",\n  "snippet": "Hi, I would like to apply for…"\n}',
      },
      "Text Classifier": {
        sub: "LLM · three categories",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "Reads the email snippet and classifies it into one of three categories. Each category has its own output path.",
        params: [
          ["Input text", "= {{ $json.snippet }}"],
          ["Categories", "Random/Personal Emails · Sales Emails · Job Application Emails"],
        ],
        input: '{\n  "snippet": "Quick question about your services…"\n}',
      },
      "OpenAI Chat Model": {
        label: "Classifier model",
        sub: "DeepSeek-V4.1-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        desc: "Language-model connection for the text classifier, configured to DeepSeek-V4.1-Flash.",
        params: [["Model", "deepseek-ai/DeepSeek-V4.1-Flash-1017"]],
        input: "Connected to Text Classifier\n(ai_languageModel)",
      },
      "mark randaom emails as read": {
        label: "Mark personal as read",
        sub: "Gmail · mark as read",
        icon: "mail",
        color: "#ea4335",
        desc: "Marks random and personal emails as read so they clear out of the inbox.",
        params: [
          ["Operation", "markAsRead"],
          ["Message ID", "= {{ $('Gmail Trigger').item.json.id }}"],
        ],
      },
      "Reply to a sales email": {
        label: "Decline the pitch",
        sub: "Gmail · reply template",
        icon: "mail",
        color: "#ea4335",
        desc: "Replies to a sales email with a polite templated decline.",
        params: [
          ["Operation", "reply"],
          ["Message", "templated polite decline"],
        ],
      },
      "Mark sales emails as read": {
        label: "Mark sales as read",
        sub: "Gmail · mark as read",
        icon: "mail",
        color: "#ea4335",
        desc: "Marks the sales email as read after the decline has been sent.",
        params: [
          ["Operation", "markAsRead"],
          ["Message ID", "= {{ $('Gmail Trigger').item.json.id }}"],
        ],
      },
      "Basic LLM Chain": {
        label: "Write the reply",
        sub: "LLM · structured output",
        icon: "chat",
        color: TELEGRAM_COLORS.red,
        desc: "Writes a personalised reply to the job applicant from the email snippet and returns the response, the applicant's email address and their full name as structured JSON.",
        params: [
          ["Input", "Email snippet + sender address"],
          ["Output parser", '{ "response": "", "email": "", "full_name": "" }'],
        ],
      },
      "OpenAI Chat Model1": {
        label: "Reply model",
        sub: "DeepSeek-V4.1-Flash",
        icon: "cpu",
        color: TELEGRAM_COLORS.green,
        dx: -45,
        desc: "Language-model connection for the application reply chain.",
        params: [["Model", "deepseek-ai/DeepSeek-V4.1-Flash-1017"]],
        input: "Connected to Basic LLM Chain\n(ai_languageModel)",
      },
      "Structured Output Parser": {
        label: "Output parser",
        sub: "name + email + reply",
        icon: "braces",
        color: TELEGRAM_COLORS.gray,
        dx: 45,
        desc: "Ensures the reply chain returns response, email and full_name as consistent JSON fields.",
        params: [["Schema example", '{ "response": "", "email": "", "full_name": "" }']],
        input: "Connected to Basic LLM Chain\n(ai_outputParser)",
      },
      "Download file": {
        label: "Download PDF",
        sub: "Google Drive · download",
        icon: "drive",
        color: "#f9ab00",
        desc: "Downloads the configured PDF from Google Drive so it can be attached to the applicant's reply.",
        params: [
          ["Operation", "download"],
          ["File ID", "YOUR_GOOGLE_DRIVE_FILE_ID"],
        ],
      },
      "Reply to job application": {
        label: "Reply with PDF",
        sub: "Gmail · reply + PDF",
        icon: "mail",
        color: "#ea4335",
        desc: "Replies to the applicant with the generated message and the downloaded PDF attached.",
        params: [
          ["Operation", "reply"],
          ["Message", "generated reply HTML"],
          ["Attachment", "PDF from Download file"],
        ],
      },
      "Append row in sheet": {
        label: "Log applicant",
        sub: "Google Sheets · append",
        icon: "table",
        color: "#0f9d58",
        desc: "Appends the applicant's name, email address and message to the tracking sheet.",
        params: [
          ["Operation", "append"],
          ["Document", "YOUR_GOOGLE_SHEET_ID"],
          ["Sheet", "gid=0"],
          ["Columns", "Name, Email Address, Message_sent"],
        ],
      },
    },
    play: [
      "Gmail Trigger",
      "OpenAI Chat Model",
      "Text Classifier",
      "OpenAI Chat Model1",
      "Structured Output Parser",
      "Basic LLM Chain",
      "Download file",
      "Reply to job application",
      "Append row in sheet",
    ],
  },
];

export const AUTOMATIONS: Automation[] = [
  {
    slug: "telegram-finance-bot",
    eyebrow: "Automation · n8n workflow",
    title: "Telegram Finance Bot",
    short: "Ask a Telegram bot for a Bitcoin, NVIDIA or Alphabet price by text or voice.",
    tags: ["Telegram", "ElevenLabs", "AI agent", "Alpha Vantage"],
    lede: "A Telegram assistant that answers price questions by text or voice note. Voice messages are transcribed with ElevenLabs, then an AI agent decides when to call a finance lookup tool that pulls live quotes from Alpha Vantage.",
    facts: [
      ["Trigger", "Telegram message"],
      ["Input", "Text or voice note"],
      ["AI", "LLM agent + memory + tool"],
      ["Price data", "Alpha Vantage"],
      ["Nodes", "9 + 7 (sub-workflow)"],
      ["Status", "Inactive in source instance"],
    ],
    summary: [
      "The workflow receives every new Telegram message and splits on one test: does the message contain a voice note? Voice messages are downloaded from Telegram and transcribed to text with ElevenLabs. Typed messages skip that step. Both arrive at the same AI agent.",
      "The agent answers general questions itself and calls the finance_checker tool only when a question is about a price. That tool runs a second workflow that fetches BTC/USD, NVIDIA and Alphabet quotes from Alpha Vantage, paced by two Wait nodes to stay inside the free-tier rate limit, and returns three named prices to the agent. The reply is sent back to the same chat.",
    ],
    highlights: [
      {
        title: "One agent, two inputs",
        body: "Voice and text converge on the same AI Agent node, so there is no duplicated logic for each input type.",
      },
      {
        title: "Prices on demand",
        body: "Market lookups live in a sub-workflow exposed as an agent tool. The agent only spends API calls when a question actually needs one.",
      },
      {
        title: "Per-user memory",
        body: "A 20-message memory window is keyed by the sender's Telegram user ID, so follow-up questions keep context and users never share a conversation.",
      },
      {
        title: "Nothing personal stored",
        body: "The reply goes to the incoming chat.id, and no Telegram IDs are hardcoded in the workflow.",
      },
    ],
    credentials: [
      "Telegram bot token",
      "ElevenLabs API access, plus the community node @elevenlabs/n8n-nodes-elevenlabs",
      "LLM credential for the chat-model node (the export uses an OpenAI-compatible model configured to deepseek-ai/DeepSeek-V4.1-Flash-1017)",
      "Alpha Vantage API key (free tier)",
    ],
    placeholders: [
      ["YOUR_ALPHA_VANTAGE_API_KEY", "Add your key to all three HTTP Request nodes, or move it into a Header Auth credential."],
      ["finance_checker tool", "Re-select the Telegram bot sub workflow after importing into your instance."],
    ],
    importSteps: [
      "Import telegram-bot-sub-workflow first, then telegram-bot.",
      "Open the finance_checker tool node in the main workflow and re-select the sub-workflow.",
      "Reconnect credentials: Telegram, ElevenLabs and the chat-model node.",
      "Replace YOUR_ALPHA_VANTAGE_API_KEY on the three HTTP Request nodes, or move it into a credential.",
      "Activate the main workflow and test with a text message, then a voice note asking for a price.",
    ],
    sanitization:
      "The export contains no API keys, tokens or pinned chat data. The Alpha Vantage key is a placeholder. If an older export of this workflow was ever shared with a real key, rotate it.",
    files: telegramFiles,
  },
  {
    slug: "indeed-cfo-outreach",
    eyebrow: "Automation · n8n workflows",
    title: "Indeed CFO Outreach",
    short: "Scrape CFO job posts, find company contacts and leave personalised Gmail drafts.",
    tags: ["Apify", "AI screening", "Brave Search", "Gmail", "Sheets"],
    lede: "Two n8n workflows that turn Indeed job listings into a shortlist of CFO prospects and a Gmail draft for each one. The scraper gathers listings, checks companies against a target profile, finds their websites and contact emails, and writes prospects to Google Sheets. The sub-workflow writes a personalised email for every new row.",
    facts: [
      ["Trigger", "Manual"],
      ["Sources", "Apify Indeed scraper · Brave Search"],
      ["Storage", "Google Sheets"],
      ["Outreach", "Gmail drafts"],
      ["Nodes", "26 + 8 (two workflows)"],
      ["Status", "Inactive in source instance"],
    ],
    summary: [
      "The main workflow calls an Apify Indeed scraper actor for CFO roles in the US, splits the results into individual companies and loops over them in batches. For each company, an LLM reads the description and returns a structured evaluation. Companies that match the configured target go through Brave Search and a second LLM chain to find their website. The workflow then scrapes the site and candidate contact pages, extracts email addresses with two Code nodes, and asks an LLM to pick the best contact address. Each finished prospect is appended to Google Sheets.",
      "When the loop completes, the workflow executes the email sub-workflow. It reads rows that still need an email, writes a personalised subject and body with an LLM, creates a Gmail draft addressed to the prospect, and marks the row as handled. Drafts stay in Gmail for you to review before sending.",
    ],
    highlights: [
      {
        title: "Batched loop with a shared sheet",
        body: "Prospects move through a Loop Over Items node; finished and unmatched items both route back until the loop empties, then the email sub-workflow runs once.",
      },
      {
        title: "Structured LLM steps",
        body: "Evaluation, website and email extraction each use an LLM chain with a structured output parser, so later nodes receive predictable JSON fields.",
      },
      {
        title: "Website contact crawling",
        body: "A request fetches the company site; a Code node finds candidate contact URLs, a second request fetches each page, and a regex in another Code node collects plausible addresses while filtering junk.",
      },
      {
        title: "Human-in-the-loop outreach",
        body: "The sub-workflow creates Gmail drafts and updates the sheet row. It never sends automatically.",
      },
      {
        title: "Cost awareness",
        body: "The README recommends running the manual trigger on a small batch first to check Apify and search costs.",
      },
    ],
    credentials: [
      "Apify token for the misceres~indeed-scraper actor",
      "LLM provider credential for the chat-model nodes (the export uses an OpenAI-compatible model configured to zai-org/GLM-5.3-Flash)",
      "Brave Search community node @brave/n8n-nodes-brave-search",
      "Google Sheets OAuth2",
      "Gmail OAuth2",
    ],
    placeholders: [
      ["YOUR_APIFY_TOKEN", "Add your Apify API token to the HTTP Request URL."],
      ["YOUR_GOOGLE_SHEET_ID", "Select your prospect spreadsheet and tab (the export uses gid=0)."],
      ["Sub-workflow selection", "Re-select Subworkflow Sending Emails in the Execute Workflow node."],
      ["Sheet columns", "Company Email, Company Website, Company Name, Company Description, Email Delivered."],
    ],
    importSteps: [
      "Import subworkflow-sending-emails first, then indeed-cfo-scraper.",
      "Open the Execute Workflow node and re-select the email sub-workflow.",
      "Reconnect Apify, the LLM chat-model nodes, Brave Search, Google Sheets and Gmail credentials.",
      "Select your prospect spreadsheet and tab.",
      "Run the manual trigger on a small batch first to check Apify and search costs.",
    ],
    sanitization:
      "The export contains no API keys, sheet IDs or pinned scrape results. The Apify token and Google Sheet ID are placeholders. If an older export ever contained a real token, rotate it.",
    files: indeedFiles,
  },
  {
    slug: "ai-compliance-lead-intake",
    eyebrow: "Automation · n8n workflow + error handler",
    title: "AI Compliance Lead Intake",
    short: "Validate, score and route inbound leads, with alerts for sales and a safe failure path.",
    tags: ["Webhook", "Python FastAPI", "Slack", "SMTP", "Data Tables"],
    lede: "An n8n lead-intake pipeline for an AI compliance training platform. A webhook validates each incoming lead, sends it to a Python service for scoring and routes the result: qualified leads reach sales through Slack and email, low-fit leads get a quiet acknowledgement, and failures are stored so nothing is lost.",
    facts: [
      ["Trigger", "POST /webhook/lead-intake"],
      ["Scoring", "Python FastAPI service"],
      ["Routing", "Slack + SMTP alerts"],
      ["Failure log", "n8n Data Table"],
      ["Nodes", "12 + 2 (error workflow)"],
      ["Status", "Active in source instance"],
    ],
    summary: [
      "A public form posts JSON to /webhook/lead-intake. The workflow first checks the email and consent and runs a honeypot; invalid submissions get a 422 response. Valid leads are normalized and sent to a Python FastAPI service that performs dedupe, rule-based scoring, LLM qualification and persistence. The returned queue decides what happens next.",
      "Hot, normal and enterprise leads alert sales in Slack, send an email and return a 200 with the lead ID and tier. Nurture and disqualified leads return a 200 with no alert. If the scoring call fails, the submission is written to an intake_failures Data Table and the caller receives a 202 so the lead is queued for review. A separate error workflow records any workflow-level failure in the same table.",
    ],
    scopeNote:
      "This case study covers the two n8n workflows only. The Python FastAPI scoring service, database schema and public form are part of a separate private build and are not shown here.",
    highlights: [
      {
        title: "Validation before scoring",
        body: "A single If node checks for a work email and consent while the webhook ignores bots. Bad input exits early with a 422 and never reaches the scoring service.",
      },
      {
        title: "Python owns scoring and persistence",
        body: "The n8n side stays thin: the FastAPI service dedupes, applies deterministic rules plus an LLM check, persists the lead and returns the tier and queue.",
      },
      {
        title: "Routing by queue",
        body: "A Switch node fans results into four queues: three alert sales, and nurture or disqualified leads return a polite acceptance without alerting anyone.",
      },
      {
        title: "Failures are data",
        body: "Scoring errors store the full submission in the intake_failures table and return a 202; the dedicated error workflow captures failures at the workflow level.",
      },
      {
        title: "Production auth note",
        body: "The source setup called the Python API over a local unauthenticated dev path. The README prescribes a Custom Auth credential with X-API-Key and disabling ALLOW_LOCAL_UNAUTHENTICATED before exposing it.",
      },
    ],
    credentials: [
      "Python FastAPI scoring service reachable from the n8n container (source: host.docker.internal:8000)",
      "n8n Data Table named intake_failures with submission_id, payload, error and created_at columns",
      "Optional Slack API credential and channel",
      "Optional SMTP credential and from/to addresses",
    ],
    placeholders: [
      ["Data Table selection", "Select the intake_failures table in the failure branch and in the error workflow."],
      ["Error workflow", "Re-link the Lead intake error handler in the main workflow settings."],
      ["Slack channel", "sales-leads is a placeholder channel name."],
      ["Email addresses", "alerts@yourdomain.com and sales@yourdomain.com are placeholders."],
    ],
    importSteps: [
      "Import lead-intake-error-handler first, then qualify-inbound-compliance-leads.",
      "In the main workflow, select or create the intake_failures Data Table in the failure branch.",
      "Re-link the error workflow in the main workflow settings.",
      "Reconnect Slack and SMTP credentials, then enable those nodes.",
      "Publish the main workflow, point the form at its production webhook URL, and add the form origin to the allowed origins.",
    ],
    sanitization:
      "Credential references, pinned sample lead data, Slack and SMTP values were removed or replaced with placeholders. Instance-specific Data Table and error-workflow IDs remain so the pair imports together; re-select them after import.",
    files: complianceFiles,
  },
  {
    slug: "message-classifier",
    eyebrow: "Automation · n8n workflow",
    title: "Message Classifier",
    short: "Sort a Gmail inbox and answer job applicants with a tailored reply and PDF.",
    tags: ["Gmail", "OpenAI", "Google Drive", "Google Sheets"],
    lede: "An n8n workflow that watches a Gmail inbox, classifies each new message with an OpenAI model and handles three paths: personal mail is marked read, sales pitches get a polite decline, and job applications receive a personalised reply with a PDF attached before being logged to Google Sheets.",
    facts: [
      ["Trigger", "Gmail · unread, every 5 minutes"],
      ["Classifier", "OpenAI Text Classifier"],
      ["Outputs", "Gmail reply + Sheets row"],
      ["Attachment", "Google Drive PDF"],
      ["Nodes", "12"],
      ["Status", "Inactive in source instance"],
    ],
    summary: [
      "The Gmail Trigger polls for unread messages every five minutes and passes each snippet to a LangChain Text Classifier backed by an OpenAI chat model. The classifier assigns one of three categories, each with its own path.",
      "Random and personal emails are marked as read. Sales emails receive a polite templated decline and are marked as read. Job applications go further: a Basic LLM Chain writes a personalised reply and extracts the applicant's name and email address as structured JSON, a Google Drive node downloads the configured PDF, a Gmail node replies with the message and attachment, and a Google Sheets node appends the applicant to a tracking sheet.",
    ],
    highlights: [
      {
        title: "Three paths, one trigger",
        body: "The Text Classifier node replaces a stack of filters with one LLM decision and three labelled outputs.",
      },
      {
        title: "Structured replies",
        body: "The job-application chain uses a structured output parser for the reply, email address and full name, so the Sheets row and Gmail reply use consistent fields.",
      },
      {
        title: "Attachment from Drive",
        body: "The PDF you want to send is downloaded from Google Drive and attached to the reply, so the template can be updated without touching the workflow.",
      },
    ],
    credentials: [
      "Gmail OAuth2 (trigger, mark-as-read and reply nodes)",
      "OpenAI credential for the classifier and reply chain",
      "Google Drive OAuth2 for the attachment",
      "Google Sheets OAuth2 for the applicant log",
    ],
    placeholders: [
      ["YOUR_GOOGLE_DRIVE_FILE_ID", "Select the PDF to attach to job-application replies."],
      ["YOUR_GOOGLE_SHEET_ID", "Select the spreadsheet that receives applicant rows (Sheet1 / gid=0 in the export)."],
      ["YOUR_COMPANY", "Replace with your company name in the reply templates."],
      ["Sheet columns", "Name, Email Address, Message_sent."],
    ],
    importSteps: [
      "Import message-classifier.",
      "Reconnect the four credentials: Gmail, OpenAI, Google Drive and Google Sheets.",
      "Select the Drive PDF and the tracking spreadsheet.",
      "Review the Gmail trigger filters, the classifier categories and the reply templates.",
      "Enable the workflow when you are ready.",
    ],
    sanitization:
      "The export contains no API keys, tokens, Drive file ID, sheet ID or company branding. Placeholders mark the spots to fill after import.",
    files: classifierFiles,
  },
];

export function getAutomation(slug: string): Automation | undefined {
  return AUTOMATIONS.find((a) => a.slug === slug);
}
