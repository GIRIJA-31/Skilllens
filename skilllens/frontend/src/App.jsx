import { useState, useRef, useEffect, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

/* ═══════════════════════════════════════════════════
   DESIGN SYSTEM — injected as <style> tag
   Aesthetic: Dark editorial with electric accents.
   Fonts: Clash Display (headings) + Cabinet Grotesk (body)
═══════════════════════════════════════════════════ */
const DS = `
@import url('https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&f[]=cabinet-grotesk@400,500,700&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:       #0a0b0f;
  --bg2:      #111318;
  --bg3:      #1a1d26;
  --border:   rgba(255,255,255,.07);
  --border2:  rgba(255,255,255,.12);
  --text:     #f0f0f5;
  --text2:    #9899a6;
  --text3:    #5a5b66;
  --lime:     #c8f135;
  --lime2:    #a8d120;
  --cyan:     #38d9f5;
  --violet:   #8b5cf6;
  --rose:     #f43f5e;
  --amber:    #f59e0b;
  --emerald:  #10b981;
  --g-lime:   linear-gradient(135deg,#c8f135,#5bf098);
  --g-cyan:   linear-gradient(135deg,#38d9f5,#7b6ff5);
  --g-rose:   linear-gradient(135deg,#f43f5e,#fb923c);
  --g-violet: linear-gradient(135deg,#8b5cf6,#d946ef);
  --g-amber:  linear-gradient(135deg,#f59e0b,#ef4444);
  --shadow:   0 4px 24px rgba(0,0,0,.5);
  --shadow-lg:0 12px 48px rgba(0,0,0,.7);
  --r-sm:8px; --r-md:14px; --r-lg:20px; --r-xl:28px;
}
html,body{background:var(--bg);color:var(--text);font-family:'Cabinet Grotesk',sans-serif;line-height:1.6;min-height:100vh}
h1,h2,h3,h4,h5,h6{font-family:'Clash Display',sans-serif}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:#333;border-radius:99px}

/* Keyframes */
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes blink{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes shimmer{0%{background-position:-600px 0}100%{background-position:600px 0}}
@keyframes slide{from{transform:translateX(-8px);opacity:0}to{transform:none;opacity:1}}
@keyframes glow{0%,100%{box-shadow:0 0 12px rgba(200,241,53,.25)}50%{box-shadow:0 0 28px rgba(200,241,53,.55)}}
@keyframes barIn{from{transform:scaleX(0)}to{transform:scaleX(1)}}

.fade-up{animation:fadeUp .5s cubic-bezier(.22,1,.36,1) both}
.fade-in{animation:fadeIn .3s ease both}
.s1{animation-delay:.04s}.s2{animation-delay:.1s}.s3{animation-delay:.17s}
.s4{animation-delay:.24s}.s5{animation-delay:.31s}.s6{animation-delay:.38s}

/* Cards */
.card{background:var(--bg2);border:1px solid var(--border);border-radius:var(--r-lg);padding:1.4rem;transition:border-color .2s,box-shadow .2s}
.card:hover{border-color:var(--border2);box-shadow:0 0 0 1px rgba(255,255,255,.04)}
.card-glow{transition:all .2s}
.card-glow:hover{border-color:rgba(200,241,53,.35)!important;box-shadow:0 0 24px rgba(200,241,53,.08)}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:7px;border:none;cursor:pointer;font-family:'Cabinet Grotesk',sans-serif;font-weight:700;font-size:14px;border-radius:var(--r-md);transition:all .18s;white-space:nowrap}
.btn:disabled{opacity:.4;cursor:not-allowed}
.btn:active:not(:disabled){transform:scale(.96)}
.btn-lime{background:var(--lime);color:#0a0b0f;padding:11px 22px;box-shadow:0 0 18px rgba(200,241,53,.3)}
.btn-lime:hover:not(:disabled){background:var(--lime2);box-shadow:0 0 28px rgba(200,241,53,.5);transform:translateY(-1px)}
.btn-outline{background:transparent;color:var(--text);padding:10px 20px;border:1px solid var(--border2)}
.btn-outline:hover{border-color:var(--lime);color:var(--lime)}
.btn-ghost{background:transparent;color:var(--text2);padding:8px 14px;font-size:13px}
.btn-ghost:hover{color:var(--text);background:var(--bg3)}
.btn-rose{background:var(--g-rose);color:#fff;padding:10px 18px;box-shadow:0 0 16px rgba(244,63,94,.25)}
.btn-cyan{background:var(--g-cyan);color:#fff;padding:10px 18px}
.btn-sm{padding:7px 14px;font-size:13px;border-radius:var(--r-sm)}

/* Nav pill */
.npill{padding:7px 16px;border-radius:99px;font-size:13px;font-weight:600;border:none;cursor:pointer;font-family:'Cabinet Grotesk',sans-serif;transition:all .18s;color:var(--text2);background:transparent}
.npill.on{background:var(--lime);color:#0a0b0f;box-shadow:0 0 16px rgba(200,241,53,.35)}
.npill:not(.on):hover{background:var(--bg3);color:var(--text)}
.npill:disabled{opacity:.3;cursor:not-allowed}

/* Tags */
.tag{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;letter-spacing:.3px}
.tg{background:rgba(16,185,129,.15);color:#34d399;border:1px solid rgba(16,185,129,.25)}
.tr{background:rgba(244,63,94,.12);color:#fb7185;border:1px solid rgba(244,63,94,.22)}
.tb{background:rgba(56,217,245,.12);color:#67e8f9;border:1px solid rgba(56,217,245,.2)}
.tv{background:rgba(139,92,246,.15);color:#a78bfa;border:1px solid rgba(139,92,246,.25)}
.ta{background:rgba(245,158,11,.12);color:#fcd34d;border:1px solid rgba(245,158,11,.2)}
.tgr{background:rgba(255,255,255,.06);color:var(--text2);border:1px solid var(--border)}

/* Input */
.inp{width:100%;padding:11px 14px;background:var(--bg3);border:1px solid var(--border2);border-radius:var(--r-md);color:var(--text);font-family:'Cabinet Grotesk',sans-serif;font-size:14px;outline:none;transition:border .18s,box-shadow .18s}
.inp:focus{border-color:var(--lime);box-shadow:0 0 0 3px rgba(200,241,53,.1)}
.inp::placeholder{color:var(--text3)}

/* Progress */
.pbar{height:6px;border-radius:99px;background:var(--bg3);overflow:hidden}
.pfill{height:100%;border-radius:99px;transition:width 1.1s cubic-bezier(.22,1,.36,1)}

/* Dot grid bg */
.dotbg{
  background-color:var(--bg);
  background-image:radial-gradient(rgba(255,255,255,.045) 1px,transparent 1px);
  background-size:28px 28px;
}
/* Glow orbs */
.orb1{position:fixed;top:-120px;left:-80px;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,rgba(200,241,53,.07) 0%,transparent 70%);pointer-events:none;z-index:0}
.orb2{position:fixed;bottom:-150px;right:-100px;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,rgba(56,217,245,.05) 0%,transparent 70%);pointer-events:none;z-index:0}

/* Skeleton */
.skel{background:linear-gradient(90deg,var(--bg2) 25%,var(--bg3) 50%,var(--bg2) 75%);background-size:600px 100%;animation:shimmer 1.4s infinite}

/* Drag active */
.drag-on{border-color:var(--lime)!important;background:rgba(200,241,53,.04)!important;box-shadow:0 0 24px rgba(200,241,53,.12)!important}

/* Course card glow on hover */
.cc:hover{transform:translateY(-3px);box-shadow:0 0 0 1px rgba(200,241,53,.2),0 12px 32px rgba(0,0,0,.5)!important}

/* Scrollable list */
.scroll-x{overflow-x:auto;scrollbar-width:none;-ms-overflow-style:none}
.scroll-x::-webkit-scrollbar{display:none}

@media(max-width:760px){
  .hide-sm{display:none!important}
  .col-sm{flex-direction:column!important}
  .w-full-sm{width:100%!important}
}
`;

/* ═══════════════════════════════════════════════════
   DATA — ALL UNCHANGED FROM ORIGINAL
═══════════════════════════════════════════════════ */
const SKILL_TAXONOMY = [
  "Python","JavaScript","TypeScript","Java","C++","C#","Go","Rust","Ruby","Kotlin","Swift","R","Scala","PHP","MATLAB","Perl","Bash","Shell","Dart","Haskell",
  "React","Vue.js","Angular","Next.js","HTML","CSS","Tailwind CSS","Bootstrap","Sass","Webpack","Vite","Svelte","jQuery","Redux","GraphQL",
  "Node.js","Django","Flask","FastAPI","Spring Boot","Express.js","Laravel","ASP.NET","Ruby on Rails","Gin",
  "SQL","PostgreSQL","MySQL","MongoDB","Redis","Elasticsearch","SQLite","DynamoDB","Firebase","Cassandra","Oracle","MS SQL",
  "Machine Learning","Deep Learning","TensorFlow","PyTorch","Scikit-learn","Keras","NLP","Computer Vision","OpenCV",
  "Pandas","NumPy","Matplotlib","Seaborn","Plotly","Data Analysis","Statistics","Data Science","Neural Networks",
  "BERT","Transformers","Hugging Face","MLOps","Feature Engineering","Model Deployment",
  "AWS","GCP","Azure","Docker","Kubernetes","Terraform","Ansible","Jenkins","CI/CD","GitHub Actions","Linux","Nginx",
  "Prometheus","Grafana","Helm","ArgoCD","Pulumi","Serverless","Lambda",
  "Git","GitHub","GitLab","JIRA","Figma","Postman","Swagger","VS Code","Jupyter","Agile","Scrum","DevOps",
  "Microservices","REST API","gRPC","WebSockets","OAuth","JWT","System Design","Design Patterns","OOP","TDD","BDD",
  "Tableau","Power BI","Looker","Spark","Hadoop","Kafka","Airflow","dbt","ETL","Data Warehousing","Snowflake","BigQuery",
  "Excel","Communication","Leadership","Problem Solving","Teamwork","Project Management","Product Management"
];

const JOB_ROLES = [
  { id:"swe",    title:"Software Engineer",  icon:"⌨️",  cat:"Engineering",   sal:"$95k–$160k",  demand:"Very High", accent:"#c8f135",
    core:["JavaScript","Python","Data Structures","Algorithms","Git","REST API","SQL","Problem Solving"],
    sec:["TypeScript","React","Node.js","Docker","AWS","System Design","CI/CD"],
    desc:"Build and maintain scalable software systems and applications." },
  { id:"ds",     title:"Data Scientist",      icon:"📊",  cat:"Data & AI",     sal:"$105k–$175k", demand:"High",      accent:"#38d9f5",
    core:["Python","Machine Learning","Statistics","Pandas","NumPy","Data Analysis","SQL","Scikit-learn"],
    sec:["TensorFlow","PyTorch","R","Spark","Tableau","NLP","Deep Learning","Data Science"],
    desc:"Analyze complex datasets to derive actionable business insights." },
  { id:"fe",     title:"Frontend Developer",  icon:"🎨",  cat:"Engineering",   sal:"$80k–$140k",  demand:"High",      accent:"#f43f5e",
    core:["HTML","CSS","JavaScript","React","Git","REST API","TypeScript","Responsive Design"],
    sec:["Next.js","Vue.js","Tailwind CSS","Redux","Webpack","Figma","Testing"],
    desc:"Create beautiful and performant user interfaces for web applications." },
  { id:"ml",     title:"ML Engineer",         icon:"🤖",  cat:"Data & AI",     sal:"$120k–$200k", demand:"Very High", accent:"#10b981",
    core:["Python","Machine Learning","Deep Learning","TensorFlow","PyTorch","Docker","Statistics","MLOps"],
    sec:["Kubernetes","AWS","Spark","NLP","Computer Vision","Model Deployment","Hugging Face"],
    desc:"Design, build and deploy production ML systems at scale." },
  { id:"be",     title:"Backend Developer",   icon:"🔧",  cat:"Engineering",   sal:"$90k–$155k",  demand:"High",      accent:"#8b5cf6",
    core:["Python","Java","Node.js","REST API","SQL","Git","System Design","Databases"],
    sec:["Microservices","Docker","AWS","Redis","Kafka","GraphQL","CI/CD"],
    desc:"Build robust server-side systems, APIs and data infrastructure." },
  { id:"da",     title:"Data Analyst",        icon:"📈",  cat:"Data & AI",     sal:"$65k–$110k",  demand:"High",      accent:"#f59e0b",
    core:["SQL","Excel","Data Analysis","Statistics","Tableau","Python","Reporting","Power BI"],
    sec:["R","Pandas","ETL","Looker","A/B Testing","Data Warehousing","Spark"],
    desc:"Transform raw data into meaningful insights through analysis and visualization." },
  { id:"devops", title:"DevOps Engineer",     icon:"🚀",  cat:"Infrastructure",sal:"$100k–$170k", demand:"Very High", accent:"#fb923c",
    core:["Linux","Docker","Kubernetes","CI/CD","AWS","Git","Bash","Monitoring"],
    sec:["Terraform","Ansible","Jenkins","Prometheus","Grafana","Helm","Nginx"],
    desc:"Bridge development and operations through automation and infrastructure as code." },
  { id:"pm",     title:"Product Manager",     icon:"🎯",  cat:"Product",       sal:"$110k–$185k", demand:"High",      accent:"#d946ef",
    core:["Agile","Scrum","SQL","Communication","Leadership","Problem Solving","Project Management","Figma"],
    sec:["JIRA","Data Analysis","A/B Testing","Tableau","OKRs","Product Management","Stakeholder Management"],
    desc:"Lead product vision, strategy and execution to deliver customer value." }
];

/* ═══════════════════════════════════════════════════
   COURSES — enriched with duration + difficulty
═══════════════════════════════════════════════════ */
const COURSES = {
  "Python":[
    {name:"Python for Everybody",            platform:"Coursera",  url:"https://coursera.org/specializations/python",                          rating:4.8,free:true, dur:"18 hrs",  diff:"Beginner"},
    {name:"Complete Python Bootcamp",         platform:"Udemy",     url:"https://udemy.com/course/complete-python-bootcamp",                    rating:4.7,free:false,dur:"22 hrs",  diff:"Beginner"},
    {name:"Python Full Course",               platform:"YouTube",   url:"https://youtube.com/watch?v=rfscVS0vtbw",                              rating:4.6,free:true, dur:"4 hrs",   diff:"Beginner"}
  ],
  "Machine Learning":[
    {name:"ML Specialization – Andrew Ng",    platform:"Coursera",  url:"https://coursera.org/specializations/machine-learning-introduction",   rating:4.9,free:true, dur:"90 hrs",  diff:"Intermediate"},
    {name:"Fast.ai Practical Deep Learning",  platform:"fast.ai",   url:"https://fast.ai",                                                      rating:4.9,free:true, dur:"60 hrs",  diff:"Intermediate"},
    {name:"ML with Python",                   platform:"YouTube",   url:"https://youtube.com/watch?v=7eh4d6sabA0",                              rating:4.7,free:true, dur:"10 hrs",  diff:"Beginner"}
  ],
  "React":[
    {name:"React – The Complete Guide",       platform:"Udemy",     url:"https://udemy.com/course/react-the-complete-guide",                    rating:4.8,free:false,dur:"49 hrs",  diff:"Beginner"},
    {name:"Full Stack Open",                  platform:"Coursera",  url:"https://fullstackopen.com",                                            rating:4.9,free:true, dur:"140 hrs", diff:"Intermediate"},
    {name:"React Crash Course",               platform:"YouTube",   url:"https://youtube.com/watch?v=w7ejDZ8SWv8",                              rating:4.7,free:true, dur:"2 hrs",   diff:"Beginner"}
  ],
  "SQL":[
    {name:"SQL for Data Science",             platform:"Coursera",  url:"https://coursera.org/learn/sql-for-data-science",                      rating:4.6,free:true, dur:"16 hrs",  diff:"Beginner"},
    {name:"Mode SQL Tutorial",                platform:"Mode",      url:"https://mode.com/sql-tutorial",                                        rating:4.7,free:true, dur:"8 hrs",   diff:"Beginner"},
    {name:"SQL Full Course",                  platform:"YouTube",   url:"https://youtube.com/watch?v=HXV3zeQKqGY",                              rating:4.5,free:true, dur:"4 hrs",   diff:"Beginner"}
  ],
  "Docker":[
    {name:"Docker & Kubernetes Guide",        platform:"Udemy",     url:"https://udemy.com/course/docker-kubernetes",                           rating:4.7,free:false,dur:"23 hrs",  diff:"Intermediate"},
    {name:"Play with Docker",                 platform:"Docker",    url:"https://labs.play-with-docker.com",                                    rating:4.5,free:true, dur:"6 hrs",   diff:"Beginner"},
    {name:"Docker Tutorial",                  platform:"YouTube",   url:"https://youtube.com/watch?v=fqMOX6JJhGo",                              rating:4.6,free:true, dur:"2 hrs",   diff:"Beginner"}
  ],
  "JavaScript":[
    {name:"JavaScript: The Complete Guide",   platform:"Udemy",     url:"https://udemy.com/course/javascript-the-complete-guide",               rating:4.8,free:false,dur:"52 hrs",  diff:"Beginner"},
    {name:"javascript.info",                  platform:"javascript.info",url:"https://javascript.info",                                         rating:4.9,free:true, dur:"Self-paced",diff:"Beginner"},
    {name:"JS Full Course – freeCodeCamp",    platform:"YouTube",   url:"https://youtube.com/watch?v=PkZNo7MFNFg",                              rating:4.7,free:true, dur:"7 hrs",   diff:"Beginner"}
  ],
  "AWS":[
    {name:"AWS Solutions Architect",          platform:"Coursera",  url:"https://coursera.org/learn/aws-certified-solutions-architect",         rating:4.6,free:true, dur:"30 hrs",  diff:"Intermediate"},
    {name:"AWS Free Tier Hands-on",           platform:"Amazon",    url:"https://aws.amazon.com/free",                                         rating:4.5,free:true, dur:"Self-paced",diff:"Beginner"},
    {name:"AWS Full Course",                  platform:"YouTube",   url:"https://youtube.com/watch?v=k1RI5locZE4",                              rating:4.6,free:true, dur:"5 hrs",   diff:"Beginner"}
  ],
  "Deep Learning":[
    {name:"Deep Learning Specialization",     platform:"Coursera",  url:"https://coursera.org/specializations/deep-learning",                   rating:4.9,free:true, dur:"130 hrs", diff:"Advanced"},
    {name:"MIT 6.S191",                       platform:"MIT OCW",   url:"http://introtodeeplearning.com",                                       rating:4.8,free:true, dur:"20 hrs",  diff:"Advanced"},
    {name:"Deep Learning with PyTorch",       platform:"YouTube",   url:"https://youtube.com/watch?v=GIsg-ZUy0MY",                              rating:4.7,free:true, dur:"6 hrs",   diff:"Intermediate"}
  ],
  "TensorFlow":[
    {name:"TensorFlow Developer Cert",        platform:"Coursera",  url:"https://coursera.org/professional-certificates/tensorflow-in-practice", rating:4.7,free:true, dur:"50 hrs",  diff:"Intermediate"},
    {name:"TensorFlow Official Tutorials",    platform:"TensorFlow",url:"https://tensorflow.org/tutorials",                                     rating:4.6,free:true, dur:"Self-paced",diff:"Beginner"},
    {name:"TF 2.0 Full Course",               platform:"YouTube",   url:"https://youtube.com/watch?v=tpCFfeUEGs8",                              rating:4.5,free:true, dur:"7 hrs",   diff:"Intermediate"}
  ],
  "TypeScript":[
    {name:"Understanding TypeScript",         platform:"Udemy",     url:"https://udemy.com/course/understanding-typescript",                    rating:4.7,free:false,dur:"22 hrs",  diff:"Intermediate"},
    {name:"TypeScript Deep Dive",             platform:"GitHub",    url:"https://basarat.gitbook.io/typescript",                               rating:4.8,free:true, dur:"Self-paced",diff:"Intermediate"},
    {name:"TypeScript Crash Course",          platform:"YouTube",   url:"https://youtube.com/watch?v=BCg4U1FzODs",                              rating:4.6,free:true, dur:"2 hrs",   diff:"Beginner"}
  ],
  "Kubernetes":[
    {name:"Kubernetes for Beginners",         platform:"Udemy",     url:"https://udemy.com/course/learn-kubernetes",                            rating:4.6,free:false,dur:"8 hrs",   diff:"Intermediate"},
    {name:"Kubernetes Docs Tutorial",         platform:"k8s.io",    url:"https://kubernetes.io/docs/tutorials",                                rating:4.5,free:true, dur:"Self-paced",diff:"Intermediate"},
    {name:"Kubernetes Full Course",           platform:"YouTube",   url:"https://youtube.com/watch?v=X48VuDVv0do",                              rating:4.7,free:true, dur:"4 hrs",   diff:"Beginner"}
  ],
  "default":[
    {name:"Search on Coursera",               platform:"Coursera",  url:"https://coursera.org/search",  rating:4.5,free:true, dur:"Varies",     diff:"Varies"},
    {name:"Search on Udemy",                  platform:"Udemy",     url:"https://udemy.com",            rating:4.4,free:false,dur:"Varies",     diff:"Varies"},
    {name:"Search on YouTube",                platform:"YouTube",   url:"https://youtube.com",          rating:4.3,free:true, dur:"Varies",     diff:"Varies"}
  ]
};

/* ═══════════════════════════════════════════════════
   PARSER — unchanged logic
═══════════════════════════════════════════════════ */
function parseResumeLocally(text) {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const nameLine = lines.find(l => /^[A-Z][a-z]+ [A-Z][a-z]+/.test(l));
  const name = nameLine || lines[0] || "Candidate";
  const email = text.match(/[\w.+-]+@[\w-]+\.\w+/)?.[0] || "";
  const phone = text.match(/[\+]?[\d\s\-().]{10,15}/)?.[0]?.trim() || "";
  const skills = SKILL_TAXONOMY.filter(skill => {
    const esc = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${esc}\\b`, "i").test(text);
  });
  const eduRx = /(?:b\.?s\.?|b\.?e\.?|b\.?tech|m\.?s\.?|m\.?tech|phd|bachelor|master|mba|diploma)[^\n]{0,120}/gi;
  const education = [...text.matchAll(eduRx)].slice(0, 3).map(m => ({ degree: m[0].trim(), year: m[0].match(/20\d{2}/)?.[0] || "" }));
  const expRx = /(?:software|data|frontend|backend|full.?stack|ml|devops|product|junior|senior|lead|principal)[^\n]{0,80}(?:engineer|developer|analyst|scientist|manager|architect|intern)[^\n]{0,60}/gi;
  const experience = [...text.matchAll(expRx)].slice(0, 5).map(m => ({ title: m[0].trim() }));
  const projIdx = lines.findIndex(l => /^projects?$/i.test(l));
  const projects = (projIdx >= 0 ? lines.slice(projIdx + 1, projIdx + 8).filter(l => l.length > 20) : []).slice(0, 4).map(l => ({ name: l.slice(0, 60) }));
  const certRx = /(?:certified|certification|certificate)[^\n]{0,100}/gi;
  const certifications = [...text.matchAll(certRx)].slice(0, 5).map(m => m[0].trim());
  const hasNums = /\d+%|\$\d+|\d+x|\d+ (users|customers|records|projects|team)/i.test(text);
  const wordCount = text.split(/\s+/).length;
  const secCount = ["experience","education","skills","projects","certifications"].filter(s => text.toLowerCase().includes(s)).length;
  const resumeScore = Math.min((skills.length >= 5 ? 25 : skills.length * 5) + (experience.length >= 2 ? 25 : experience.length * 12) + (education.length > 0 ? 20 : 0) + Math.min(projects.length * 5, 20) + (certifications.length > 0 ? 10 : 0), 100);
  const ats_score = Math.min(50 + (skills.length > 8 ? 20 : skills.length * 2) + (hasNums ? 15 : 0) + secCount * 2 + (wordCount > 300 ? 8 : 0), 100);
  const ats_feedback = [
    hasNums ? "✓ Quantified achievements detected" : "Add metrics like 'improved efficiency by 40%'",
    skills.length >= 8 ? "✓ Good keyword density" : "Add more technical skills for better ATS ranking",
    wordCount >= 300 ? "✓ Resume length looks good" : "Expand experience descriptions for more depth",
    secCount >= 4 ? "✓ Clear section headings detected" : "Use clear headings: Skills, Experience, Education, Projects"
  ];
  const summary = skills.length > 0
    ? `Professional with ${skills.length} identified skills including ${skills.slice(0, 3).join(", ")}.`
    : "Resume parsed. Add a SKILLS section with keywords to improve detection.";
  return { name, email, phone, summary, skills, education, experience, projects, certifications, resumeScore, ats_score, ats_feedback, strengths: skills.slice(0, 3), improvement_areas: [skills.length < 6 ? "Add more relevant technical skills" : "Consider adding cloud platform skills", experience.length === 0 ? "Add work experience or internships" : "Quantify achievements with numbers/percentages"] };
}

/* ═══════════════════════════════════════════════════
   MATCHING — unchanged logic
═══════════════════════════════════════════════════ */
function skillsMatch(userSkills, req) {
  const n = req.toLowerCase();
  return userSkills.some(u => { const ul = u.toLowerCase(); return ul === n || ul.includes(n) || n.includes(ul); });
}
function calcMatch(userSkills, job) {
  const coreM = job.core.filter(s => skillsMatch(userSkills, s));
  const secM  = job.sec.filter(s => skillsMatch(userSkills, s));
  const w = (coreM.length * 2 + secM.length) / (job.core.length * 2 + job.sec.length);
  return {
    matchScore: Math.min(Math.round(w * 100), 100),
    hasCore: coreM, hasSec: secM,
    missingCore: job.core.filter(s => !skillsMatch(userSkills, s)),
    missingSec:  job.sec.filter(s  => !skillsMatch(userSkills, s))
  };
}
function getCourses(skill) {
  const k = Object.keys(COURSES).find(k => k.toLowerCase() === skill.toLowerCase());
  return COURSES[k] || COURSES["default"];
}

/* ═══════════════════════════════════════════════════
   CAREER KB — unchanged
═══════════════════════════════════════════════════ */
const KB = [
  { p:["hello","hi","hey","hii"],            r:()=>"Hey! 👋 I'm your Career AI. Ask me about skill gaps, job matches, salary, courses, or roadmaps." },
  { p:["resume score","my score"],           r:(p)=>p?`Your resume scored **${p.resumeScore}%**. ${p.resumeScore<60?"To improve:\n• Add more skills\n• Quantify achievements\n• Add Projects section":"Looking solid! Push higher with:\n• Quantified achievements\n• Certifications"}`:"Analyze your resume first." },
  { p:["ats","applicant tracking"],          r:(p)=>p?`ATS score: **${p.ats_score}%**.\n\nTips:\n• Use exact skill names\n• Add dedicated Skills section\n• Standard headings only\n• Avoid tables/graphics`:"ATS scans for keywords. Use exact skill names, clear headings, quantified achievements." },
  { p:["what skills","my skills"],           r:(p)=>p?`Found **${p.skills.length} skills**: ${p.skills.slice(0,15).join(", ")}${p.skills.length>15?` +${p.skills.length-15} more`:""}.\n\nAdd a clear SKILLS section to improve detection.`:"Upload your resume first." },
  { p:["missing skills","skill gap"],        r:(p,m)=>{if(!p||!m?.length)return"Analyze your resume first.";const t=m[0];return`For **${t.title}** (${t.matchScore}% match):\n\n**Core gaps:** ${t.missingCore.slice(0,5).join(", ")||"None! 🎉"}\n**Secondary gaps:** ${t.missingSec.slice(0,4).join(", ")||"None!"}\n\nFocus on core skills first.`}},
  { p:["best job","job match","which job"],  r:(p,m)=>{if(!m?.length)return"Upload your resume first.";return`Your top matches:\n\n${m.slice(0,3).map((j,i)=>`${i+1}. **${j.title}** — ${j.matchScore}% (${j.sal})`).join("\n")}\n\nSee the Jobs tab for full breakdown.`}},
  { p:["data scientist","data science"],     r:()=>"**Data Scientist roadmap:**\n\n1. Python (pandas, numpy)\n2. Statistics & probability\n3. Machine Learning\n4. SQL\n5. Deep learning\n6. Data visualization\n\nBest free resource: Andrew Ng's ML Specialization ⭐" },
  { p:["software engineer","swe"],           r:()=>"**Software Engineer roadmap:**\n\n1. Data Structures & Algorithms\n2. Python or JavaScript\n3. Git & REST APIs\n4. SQL\n5. System design\n6. One framework\n\nPractice LeetCode + build 3 real projects." },
  { p:["machine learning","ml engineer"],    r:()=>"**ML Engineer roadmap:**\n\n1. Python + software engineering\n2. ML fundamentals\n3. Deep learning (PyTorch)\n4. MLOps + Docker\n5. Cloud (AWS SageMaker)\n6. Data pipelines" },
  { p:["frontend","front end"],             r:()=>"**Frontend Developer roadmap:**\n\n1. HTML + CSS\n2. JavaScript (ES6+)\n3. React\n4. TypeScript\n5. Git\n6. Testing\n\nBuild 3-4 portfolio projects." },
  { p:["devops","cloud engineer"],           r:()=>"**DevOps roadmap:**\n\n1. Linux\n2. Docker\n3. Kubernetes\n4. CI/CD\n5. AWS\n6. Terraform\n\nGet AWS Solutions Architect cert." },
  { p:["salary","how much","pay","earn"],    r:(p,m)=>{if(m?.length){return`**${m[0].title}** pays **${m[0].sal}**.\n\n${m.slice(0,5).map(j=>`• ${j.title}: ${j.sal}`).join("\n")}`;}return"Salary ranges:\n• Software Engineer: $95k–$160k\n• Data Scientist: $105k–$175k\n• ML Engineer: $120k–$200k\n• Frontend: $80k–$140k";}},
  { p:["job search","find job","apply"],     r:()=>"**Job search tips:**\n\n1. Optimize LinkedIn\n2. GitHub portfolio\n3. Apply 10-15 roles/week\n4. Target 60%+ match roles\n5. Referrals (50% of jobs!)\n6. LeetCode + system design prep" },
  { p:["course","learn","study","resource"], r:(p,m)=>{if(m?.length&&m[0].missingCore.length>0){return`For **${m[0].missingCore[0]}**:\n\n• Coursera (audit free)\n• YouTube tutorials\n• Official docs\n\nCheck the **Courses** tab for curated picks!`;}return"Check the **Courses** tab for curated free and paid courses for all your skill gaps!"}},
  { p:["certification","certificate"],       r:()=>"**Top certs:**\n\n• Cloud: AWS Solutions Architect, GCP Pro\n• Data/ML: TensorFlow Dev, Google Data Analytics\n• General: Meta Front-End Dev, IBM Data Science\n\nAll on Coursera — audit for free!" },
  { p:["thank","thanks","great","awesome"],  r:()=>"Happy to help! 😊 Ask anything else." },
  { p:["*"],                                  r:()=>"Try asking:\n\n• 'What skills am I missing?'\n• 'What is my best job match?'\n• 'How do I become a data scientist?'\n• 'How to improve my resume score?'" }
];
function careerResponse(input, parsed, matches) {
  const low = input.toLowerCase();
  for (const e of KB) {
    if (e.p.includes("*")) continue;
    if (e.p.some(p => low.includes(p))) return e.r(parsed, matches);
  }
  return KB[KB.length-1].r();
}
function renderMsg(text) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/\*\*(.+?)\*\*/g);
    return <div key={i} style={{ minHeight: line ? "1.4em" : "0.6em" }}>{parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: "#c8f135" }}>{p}</strong> : p)}</div>;
  });
}

/* ═══════════════════════════════════════════════════
   PLATFORM STYLES
═══════════════════════════════════════════════════ */
const PLAT = {
  "Coursera":      { color:"#0056D2", bg:"rgba(0,86,210,.15)",  emoji:"🎓" },
  "Udemy":         { color:"#a435f0", bg:"rgba(164,53,240,.12)", emoji:"📚" },
  "YouTube":       { color:"#ff0000", bg:"rgba(255,0,0,.12)",    emoji:"▶️" },
  "fast.ai":       { color:"#00b894", bg:"rgba(0,184,148,.12)",  emoji:"⚡" },
  "MIT OCW":       { color:"#cc0000", bg:"rgba(204,0,0,.12)",    emoji:"🏛️" },
  "javascript.info":{ color:"#f7df1e",bg:"rgba(247,223,30,.12)", emoji:"📖" },
  "Docker":        { color:"#2496ED", bg:"rgba(36,150,237,.12)", emoji:"🐳" },
  "Amazon":        { color:"#ff9900", bg:"rgba(255,153,0,.12)",  emoji:"☁️" },
  "TensorFlow":    { color:"#ff6f00", bg:"rgba(255,111,0,.12)",  emoji:"🔥" },
  "Mode":          { color:"#888",    bg:"rgba(136,136,136,.12)",emoji:"📊" },
  "k8s.io":        { color:"#326CE5", bg:"rgba(50,108,229,.12)", emoji:"☸️" },
  "GitHub":        { color:"#888",    bg:"rgba(136,136,136,.12)",emoji:"🐙" },
  "default":       { color:"#c8f135", bg:"rgba(200,241,53,.1)",  emoji:"📖" }
};
const DIFF_CLS = { "Beginner":"tg", "Intermediate":"tb", "Advanced":"tv", "Varies":"tgr" };
const scoreColor = s => s>=70?"#c8f135":s>=45?"#f59e0b":"#f43f5e";
const scoreLabel = s => s>=75?"Excellent":s>=60?"Good":s>=40?"Fair":"Needs Work";

/* ═══════════════════════════════════════════════════
   REUSABLE UI PRIMITIVES
═══════════════════════════════════════════════════ */
function Card({ children, className="", style={}, onClick }) {
  return (
    <div onClick={onClick} className={`card ${className}`} style={{ cursor:onClick?"pointer":"default", ...style }}>
      {children}
    </div>
  );
}

function Ring({ score, size=84 }) {
  const sw = 7, r=(size-sw)/2, c=2*Math.PI*r, col=scoreColor(score);
  return (
    <svg width={size} height={size} style={{ transform:"rotate(-90deg)", flexShrink:0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={sw}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={col} strokeWidth={sw}
        strokeDasharray={c} strokeDashoffset={c-(score/100)*c} strokeLinecap="round"
        style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)", filter:`drop-shadow(0 0 5px ${col}88)` }}/>
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        fill={col} fontSize={size*.19} fontWeight="700"
        style={{ transform:`rotate(90deg)`, transformOrigin:`${size/2}px ${size/2}px`, fontFamily:"'Clash Display',sans-serif" }}>
        {score}%
      </text>
    </svg>
  );
}

function SkillTag({ skill, type="have", small=false }) {
  const cls = type==="have"?"tg":type==="missing"?"tr":"tgr";
  return (
    <span className={`tag ${cls}`} style={{ fontSize:small?10:12, margin:"3px 3px 3px 0" }}>
      {type==="have"?"✓ ":type==="missing"?"○ ":""}{skill}
    </span>
  );
}

function StatCard({ label, value, sub, grad, icon, delay="" }) {
  return (
    <div className={`card card-glow fade-up ${delay}`} style={{ display:"flex", alignItems:"center", gap:14 }}>
      <div style={{ width:46, height:46, borderRadius:12, background:grad, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize:11, color:"var(--text3)", fontWeight:700, textTransform:"uppercase", letterSpacing:".8px", marginBottom:2 }}>{label}</div>
        <div style={{ fontSize:22, fontWeight:700, fontFamily:"'Clash Display',sans-serif", color:"var(--text)", lineHeight:1 }}>{value}</div>
        {sub && <div style={{ fontSize:12, color:"var(--text2)", marginTop:2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function SectionHead({ title, sub, badge }) {
  return (
    <div style={{ marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:"var(--text)" }}>{title}</h2>
        {badge && <span className="tag tb" style={{ fontSize:11 }}>{badge}</span>}
      </div>
      {sub && <p style={{ color:"var(--text2)", marginTop:4, fontSize:14 }}>{sub}</p>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════ */
function Navbar({ page, setPage, parsed }) {
  const items = [
    { id:"upload",    label:"Upload",    emoji:"↑" },
    { id:"dashboard", label:"Dashboard", emoji:"◈", lock:!parsed },
    { id:"jobs",      label:"Jobs",      emoji:"◉", lock:!parsed },
    { id:"skills",    label:"Skills",    emoji:"◎", lock:!parsed },
    { id:"courses",   label:"Courses",   emoji:"◑", lock:!parsed },
    { id:"chat",      label:"Career AI", emoji:"◆" },
    { id:"history",   label:"History",   emoji:"◷" }
  ];
  return (
    <nav style={{
      position:"sticky", top:0, zIndex:200,
      background:"rgba(10,11,15,.88)", backdropFilter:"blur(18px)",
      borderBottom:"1px solid var(--border)"
    }}>
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"0 1.5rem", height:60, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:9, background:"var(--lime)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:900, color:"#0a0b0f", animation:"glow 3s ease-in-out infinite" }}>✦</div>
          <div>
            <span style={{ fontFamily:"'Clash Display',sans-serif", fontWeight:700, fontSize:15, color:"var(--text)", letterSpacing:"-.2px" }}>SkillLens</span>
            <span style={{ display:"block", fontSize:9, color:"var(--text3)", letterSpacing:"1px", marginTop:-2 }}>AI CAREER ANALYZER</span>
          </div>
          <span className="tag tv hide-sm" style={{ fontSize:10, marginLeft:4 }}>FREE · NO API KEY</span>
        </div>
        {/* Nav pills */}
        <div style={{ display:"flex", gap:3, background:"var(--bg2)", borderRadius:99, padding:4, border:"1px solid var(--border)" }}>
          {items.map(n => (
            <button key={n.id} className={`npill ${page===n.id?"on":""}`}
              disabled={n.lock} onClick={()=>!n.lock&&setPage(n.id)}>
              <span style={{ marginRight:4, fontSize:10, opacity:.7 }}>{n.emoji}</span>
              <span className="hide-sm">{n.label}</span>
              <span style={{ display:"none" }}>{n.emoji}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════
   UPLOAD PAGE
═══════════════════════════════════════════════════ */
function UploadPage({ resumeText, setResumeText, onAnalyze, loading, loadMsg }) {
  const [drag, setDrag] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef();

  function readFile(file) {
    setFileName(file.name);
    const r = new FileReader();
    r.onload = ev => setResumeText(ev.target.result);
    r.readAsText(file);
  }

  return (
    <div style={{ maxWidth:780, margin:"0 auto" }}>
      {/* Hero */}
      <div className="fade-up" style={{ textAlign:"center", padding:"3rem 1rem 2rem" }}>
        <div className="tag tv" style={{ fontSize:11, marginBottom:18, display:"inline-flex" }}>
          ✦ AI-POWERED CAREER INTELLIGENCE
        </div>
        <h1 style={{ fontSize:"clamp(30px,5.5vw,54px)", fontWeight:700, lineHeight:1.12, marginBottom:14, letterSpacing:"-1.5px" }}>
          Decode your skill gaps.<br/>
          <span style={{ color:"var(--lime)" }}>Accelerate your career.</span>
        </h1>
        <p style={{ fontSize:16, color:"var(--text2)", maxWidth:500, margin:"0 auto" }}>
          Upload your resume and get instant AI-powered skill analysis, job matching, and personalized course recommendations.
        </p>
      </div>

      {/* Upload card */}
      <Card className="fade-up s2" style={{ padding:"2rem", marginBottom:"1rem" }}>
        {/* Drop zone */}
        <div
          className={drag?"drag-on":""}
          onDragOver={e=>{e.preventDefault();setDrag(true);}}
          onDragLeave={()=>setDrag(false)}
          onDrop={e=>{e.preventDefault();setDrag(false);const f=e.dataTransfer.files[0];if(f)readFile(f);}}
          onClick={()=>fileRef.current?.click()}
          style={{
            border:"1.5px dashed rgba(255,255,255,.15)", borderRadius:14,
            padding:"2.5rem 1.5rem", textAlign:"center", cursor:"pointer",
            marginBottom:"1.5rem", background:"var(--bg3)", transition:"all .2s",
            position:"relative", overflow:"hidden"
          }}>
          {/* Subtle grid pattern */}
          <div style={{ position:"absolute", inset:0, backgroundImage:"radial-gradient(rgba(200,241,53,.04) 1px,transparent 1px)", backgroundSize:"20px 20px", pointerEvents:"none" }}/>
          <div style={{ fontSize:42, marginBottom:10 }}>{fileName?"✅":"📄"}</div>
          <p style={{ fontWeight:700, fontSize:15, marginBottom:5, color:"var(--text)" }}>
            {fileName ? fileName : "Drop your resume here"}
          </p>
          <p style={{ fontSize:13, color:"var(--text2)" }}>
            {fileName ? <span style={{ color:"var(--lime)", fontSize:13 }}>File loaded — ready to analyze ↓</span> : "Supports TXT, DOCX — or paste below"}
          </p>
          <input ref={fileRef} type="file" accept=".txt,.docx" style={{ display:"none" }}
            onChange={e=>{const f=e.target.files?.[0];if(f)readFile(f);}}/>
        </div>

        {/* Textarea */}
        <div style={{ fontSize:12, color:"var(--text3)", fontWeight:700, letterSpacing:".6px", marginBottom:8, textTransform:"uppercase" }}>✏ Paste resume text</div>
        <textarea
          value={resumeText} onChange={e=>setResumeText(e.target.value)}
          className="inp"
          placeholder={`Jane Smith\njane@email.com\n\nSKILLS\nPython, Machine Learning, TensorFlow, Pandas, NumPy, SQL, Docker, Git\n\nEXPERIENCE\nData Analyst — TechCorp (2022–2024)\n- Built ML pipeline processing 2M records daily (+40% efficiency)\n- Improved prediction accuracy by 35%\n\nEDUCATION\nB.S. Computer Science — State University, 2022\n\nPROJECTS\nCustomer Churn Prediction: 87% accuracy ML model`}
          style={{ minHeight:200, resize:"vertical", fontFamily:"monospace", fontSize:13, lineHeight:1.7, marginBottom:"1.25rem" }}
        />

        {/* Actions */}
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <button className="btn btn-lime" onClick={onAnalyze} disabled={!resumeText.trim()||loading}>
            {loading
              ? <><span style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>⚙</span> Analyzing…</>
              : <><span>✦</span> Analyze Resume</>}
          </button>
          {resumeText.trim() && !loading && (
            <button className="btn btn-ghost" onClick={()=>{setResumeText("");setFileName("");}}>✕ Clear</button>
          )}
          {!resumeText.trim() && <span style={{ fontSize:13, color:"var(--text3)" }}>Paste or upload a resume to begin</span>}
        </div>

        {/* Loading bar */}
        {loading && (
          <div style={{ marginTop:"1.25rem" }}>
            <div style={{ fontSize:12, color:"var(--lime)", fontWeight:700, marginBottom:8, letterSpacing:".4px" }}>
              ⚡ {loadMsg}
            </div>
            <div className="pbar">
              <div className="pfill" style={{ width:"0%", background:"var(--g-lime)", animation:"barIn 3s ease forwards" }}/>
            </div>
            <style>{`@keyframes barIn{from{width:0%}to{width:92%}}`}</style>
          </div>
        )}
      </Card>

      {/* Feature tiles */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(165px,1fr))", gap:10 }}>
        {[
          { icon:"🔍", g:"var(--g-lime)",   t:"NLP Skill Extraction",  d:"200+ skills matched from text" },
          { icon:"⚡", g:"var(--g-cyan)",   t:"Instant Job Matching",   d:"Ranked against 8 roles" },
          { icon:"📊", g:"var(--g-violet)", t:"Gap Analysis",           d:"See exactly what to learn" },
          { icon:"📚", g:"var(--g-rose)",   t:"Course Picks",           d:"Free & paid per skill" }
        ].map((f,i)=>(
          <div key={f.t} className={`card fade-up s${i+3}`} style={{ display:"flex", gap:12, alignItems:"center", padding:"1rem 1.1rem" }}>
            <div style={{ width:36, height:36, borderRadius:10, background:f.g, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0 }}>{f.icon}</div>
            <div>
              <p style={{ fontWeight:700, fontSize:13, color:"var(--text)", marginBottom:2 }}>{f.t}</p>
              <p style={{ fontSize:12, color:"var(--text2)", margin:0 }}>{f.d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   DASHBOARD PAGE
═══════════════════════════════════════════════════ */
function DashboardPage({ parsed, matches, selected, setSelected }) {
  const barData = matches.slice(0,6).map(m=>({
    name: m.title.replace(" Engineer","").replace(" Developer","").replace(" Scientist",""),
    score: m.matchScore, fill: m.accent
  }));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>

      {/* Success banner */}
      <div className="fade-in" style={{
        background:"rgba(200,241,53,.07)", border:"1px solid rgba(200,241,53,.2)",
        borderRadius:14, padding:"1rem 1.4rem",
        display:"flex", alignItems:"center", gap:12
      }}>
        <span style={{ fontSize:22, animation:"pulse 2s ease-in-out infinite" }}>🎉</span>
        <div>
          <p style={{ fontWeight:700, fontSize:14, color:"var(--lime)", margin:0 }}>Resume analyzed successfully!</p>
          <p style={{ fontSize:13, color:"var(--text2)", margin:0 }}>
            {parsed.skills.length} skills found · {matches.length} roles matched · Best fit: <strong style={{ color:"var(--text)" }}>{matches[0]?.title}</strong> at {matches[0]?.matchScore}%
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:12 }}>
        <StatCard label="Resume Score"  value={`${parsed.resumeScore}%`} sub={scoreLabel(parsed.resumeScore)} grad="var(--g-lime)"   icon="📄" delay="s1"/>
        <StatCard label="ATS Score"     value={`${parsed.ats_score}%`}   sub="Recruiter visibility"           grad="var(--g-cyan)"   icon="🤖" delay="s2"/>
        <StatCard label="Skills Found"  value={parsed.skills.length}     sub="Unique skills detected"         grad="var(--g-violet)" icon="🧠" delay="s3"/>
        <StatCard label="Best Match"    value={`${matches[0]?.matchScore||0}%`} sub={matches[0]?.title}       grad="var(--g-rose)"   icon="🏆" delay="s4"/>
      </div>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:"1.25rem" }}>
        <Card className="fade-up s2">
          <p style={{ fontWeight:700, fontSize:15, marginBottom:"1.1rem", color:"var(--text)" }}>Job match scores</p>
          <div style={{ height:240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left:70, right:36, top:4, bottom:4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" horizontal={false}/>
                <XAxis type="number" domain={[0,100]} tick={{ fontSize:11, fill:"var(--text3)" }} tickFormatter={v=>`${v}%`}/>
                <YAxis type="category" dataKey="name" tick={{ fontSize:12, fill:"var(--text2)" }} width={80}/>
                <Tooltip formatter={v=>[`${v}%`,"Match"]}
                  contentStyle={{ background:"var(--bg2)", border:"1px solid var(--border2)", borderRadius:10, fontSize:13, color:"var(--text)" }}/>
                <Bar dataKey="score" radius={[0,6,6,0]}>
                  {barData.map((e,i)=><Cell key={i} fill={e.fill}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="fade-up s3" style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <p style={{ fontWeight:700, fontSize:15, color:"var(--text)" }}>Top role coverage</p>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
            <Ring score={matches[0]?.matchScore||0} size={96}/>
            <div style={{ textAlign:"center" }}>
              <p style={{ fontWeight:700, fontSize:14, color:"var(--text)", margin:0 }}>{matches[0]?.title}</p>
              <p style={{ fontSize:12, color:"var(--text2)" }}>{matches[0]?.sal}</p>
            </div>
          </div>
          {[["Core skills", matches[0]?.hasCore?.length, matches[0]?.core?.length, "#c8f135"],
            ["Secondary",   matches[0]?.hasSec?.length,  matches[0]?.sec?.length,  "#38d9f5"]
          ].map(([label,have,total,color])=>total&&(
            <div key={label}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:5 }}>
                <span style={{ color:"var(--text2)" }}>{label}</span>
                <span style={{ fontWeight:700, color:"var(--text)" }}>{have}/{total}</span>
              </div>
              <div className="pbar">
                <div className="pfill" style={{ width:`${Math.round((have/total)*100)}%`, background:color }}/>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Profile + ATS */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25rem" }}>
        <Card className="fade-up s4">
          <p style={{ fontWeight:700, fontSize:15, marginBottom:"1rem", color:"var(--text)" }}>Profile summary</p>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:"1rem" }}>
            <div style={{ width:46, height:46, borderRadius:"50%", background:"var(--g-lime)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:700, color:"#0a0b0f", flexShrink:0 }}>
              {(parsed.name||"?").charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight:700, fontSize:15, margin:0 }}>{parsed.name}</p>
              <p style={{ fontSize:13, color:"var(--text2)", margin:"2px 0 0" }}>{parsed.email||"No email detected"}</p>
            </div>
          </div>
          <p style={{ fontSize:13, color:"var(--text2)", lineHeight:1.7, marginBottom:"1rem", borderLeft:"2px solid var(--border2)", paddingLeft:10 }}>{parsed.summary}</p>
          <div style={{ fontSize:11, color:"var(--text3)", marginBottom:6, fontWeight:700, letterSpacing:".6px", textTransform:"uppercase" }}>Top skills</div>
          <div>{(parsed.strengths||[]).map(s=><SkillTag key={s} skill={s} type="have"/>)}</div>
        </Card>

        <Card className="fade-up s5">
          <p style={{ fontWeight:700, fontSize:15, marginBottom:"1rem", color:"var(--text)" }}>ATS optimization</p>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {(parsed.ats_feedback||[]).map((tip,i)=>(
              <div key={i} style={{
                display:"flex", gap:10, padding:"10px 12px", borderRadius:10,
                background: tip.startsWith("✓")?"rgba(200,241,53,.07)":"rgba(245,158,11,.07)",
                border:`1px solid ${tip.startsWith("✓")?"rgba(200,241,53,.2)":"rgba(245,158,11,.2)"}`
              }}>
                <span style={{ fontSize:15, flexShrink:0 }}>{tip.startsWith("✓")?"✅":"💡"}</span>
                <span style={{ fontSize:13, color: tip.startsWith("✓")?"#c8f135":"#fcd34d" }}>{tip}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   JOBS PAGE
═══════════════════════════════════════════════════ */
function JobsPage({ matches, selected, setSelected, parsed }) {
  return (
    <div>
      <SectionHead title="Job Role Matches" sub={`Ranked by skill compatibility · ${parsed?.skills?.length||0} skills detected`} badge={`${matches.length} roles`}/>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:"1rem", marginBottom:"1.5rem" }}>
        {matches.map((job,i)=>(
          <div key={job.id} className={`card card-glow fade-up s${Math.min(i+1,6)}`}
            onClick={()=>setSelected(job)}
            style={{
              cursor:"pointer", transition:"all .2s",
              border: selected?.id===job.id ? `1px solid ${job.accent}66` : "1px solid var(--border)",
              background: selected?.id===job.id ? `${job.accent}08` : "var(--bg2)",
              boxShadow: selected?.id===job.id ? `0 0 20px ${job.accent}20` : "none"
            }}>
            {/* Header */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:`${job.accent}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{job.icon}</div>
                  <div>
                    <p style={{ fontWeight:700, fontSize:14, margin:0 }}>{job.title}</p>
                    <p style={{ fontSize:11, color:"var(--text2)", margin:0 }}>{job.cat}</p>
                  </div>
                </div>
                <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                  <span className="tag tgr" style={{ fontSize:10 }}>💰 {job.sal}</span>
                  <span className={`tag ${job.demand==="Very High"?"tg":"tb"}`} style={{ fontSize:10 }}>{job.demand} demand</span>
                  {i===0&&<span className="tag ta" style={{ fontSize:10 }}>⭐ Best fit</span>}
                </div>
              </div>
              <Ring score={job.matchScore} size={62} />
            </div>
            <p style={{ fontSize:13, color:"var(--text2)", marginBottom:10, lineHeight:1.5 }}>{job.desc}</p>
            <div style={{ borderTop:"1px solid var(--border)", paddingTop:10 }}>
              <p style={{ fontSize:11, color:"var(--text3)", marginBottom:5, fontWeight:700, letterSpacing:".5px", textTransform:"uppercase" }}>
                Missing {job.missingCore.length+job.missingSec.length} skills
              </p>
              <div>
                {job.missingCore.slice(0,3).map(s=><SkillTag key={s} skill={s} type="missing" small/>)}
                {job.missingCore.length>3&&<span className="tag tgr" style={{ fontSize:10 }}>+{job.missingCore.length-3} core</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <Card className="fade-in" style={{ borderTop:`2px solid ${selected.accent}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:"1.5rem" }}>
            <div style={{ width:42, height:42, borderRadius:12, background:`${selected.accent}18`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{selected.icon}</div>
            <div>
              <p style={{ fontWeight:700, fontSize:16, margin:0 }}>{selected.title} — Full Skill Breakdown</p>
              <p style={{ fontSize:13, color:"var(--text2)", margin:0 }}>{selected.matchScore}% match · {selected.missingCore.length+selected.missingSec.length} gaps to fill</p>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem" }}>
            {[["🔴 Core skills (must-have)", selected.core],["🟡 Secondary (good-to-have)", selected.sec]].map(([label,list])=>(
              <div key={label}>
                <p style={{ fontWeight:600, fontSize:13, marginBottom:8, color:"var(--text2)" }}>{label}</p>
                <div>{list.map(s=><SkillTag key={s} skill={s} type={skillsMatch(parsed?.skills||[],s)?"have":"missing"}/>)}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   SKILLS PAGE
═══════════════════════════════════════════════════ */
function SkillsPage({ parsed, matches }) {
  const priorityGaps = (() => {
    const freq = {};
    matches.forEach(job=>{
      job.missingCore.forEach(s=>{freq[s]=(freq[s]||0)+2;});
      job.missingSec.forEach(s=>{freq[s]=(freq[s]||0)+1;});
    });
    return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,15);
  })();

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      <SectionHead title="Your Skill Profile" sub={`${parsed.skills.length} skills detected from your resume`} badge={`${parsed.skills.length} skills`}/>

      <Card>
        <div style={{ fontWeight:700, fontSize:15, marginBottom:"1rem", display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ color:"#c8f135" }}>✓</span> Skills you have
        </div>
        {parsed.skills.length > 0
          ? <div>{parsed.skills.map(s=><SkillTag key={s} skill={s} type="have"/>)}</div>
          : <div style={{ textAlign:"center", padding:"2rem", color:"var(--text2)" }}>
              <p style={{ fontSize:32, marginBottom:8 }}>🔍</p>
              <p>No skills detected. Add a clear SKILLS section with keywords like "Python", "React", "SQL".</p>
            </div>
        }
      </Card>

      {parsed.certifications?.length > 0 && (
        <Card>
          <p style={{ fontWeight:700, fontSize:15, marginBottom:"1rem" }}>🏅 Certifications</p>
          <div>{parsed.certifications.map((c,i)=><SkillTag key={i} skill={c} type="neutral"/>)}</div>
        </Card>
      )}

      <Card>
        <p style={{ fontWeight:700, fontSize:15, marginBottom:"1rem" }}>🎯 Priority skills to learn</p>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {priorityGaps.map(([skill,count],i)=>{
            const pct = Math.min((count/16)*100,100);
            return (
              <div key={skill} style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ width:22, height:22, borderRadius:"50%", background:"var(--g-rose)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, color:"#fff", fontWeight:700, flexShrink:0 }}>{i+1}</div>
                <div style={{ flex:1, fontSize:14, fontWeight:500 }}>{skill}</div>
                <span className="tag tr" style={{ fontSize:10 }}>×{Math.ceil(count/2)} roles</span>
                <div style={{ width:90 }}>
                  <div className="pbar">
                    <div className="pfill" style={{ width:`${pct}%`, background:"var(--g-rose)" }}/>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {parsed.improvement_areas?.length > 0 && (
        <Card>
          <p style={{ fontWeight:700, fontSize:15, marginBottom:"1rem" }}>💡 Improvement suggestions</p>
          {parsed.improvement_areas.map((a,i)=>(
            <div key={i} style={{ display:"flex", gap:10, padding:"11px 13px", marginBottom:8, background:"rgba(245,158,11,.07)", borderRadius:10, border:"1px solid rgba(245,158,11,.2)", fontSize:13, color:"#fcd34d" }}>
              <span>→</span>{a}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   COURSES PAGE — richly redesigned
═══════════════════════════════════════════════════ */
function CoursesPage({ matches }) {
  const [activeRole, setActiveRole] = useState(0);
  const job = matches[activeRole];
  if (!job) return <div style={{ padding:"2rem", color:"var(--text2)" }}>Analyze a resume first.</div>;
  const gapSkills = [...job.missingCore, ...job.missingSec];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      <SectionHead title="Learning Recommendations" sub="Curated courses for your skill gaps — free resources prioritized"/>

      {/* Role selector */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {matches.slice(0,4).map((m,i)=>(
          <button key={m.id} onClick={()=>setActiveRole(i)}
            className={activeRole===i?"btn btn-lime btn-sm":"btn btn-outline btn-sm"}>
            {m.icon} {m.title}
            <span style={{ opacity:.7, fontSize:11 }}>({m.matchScore}%)</span>
          </button>
        ))}
      </div>

      {/* Role banner */}
      <div style={{ background:`${job.accent}0f`, border:`1px solid ${job.accent}30`, borderRadius:14, padding:"1rem 1.4rem", display:"flex", alignItems:"center", gap:14 }}>
        <span style={{ fontSize:28 }}>{job.icon}</span>
        <div style={{ flex:1 }}>
          <p style={{ fontWeight:700, fontSize:15, color:"var(--text)", margin:0 }}>{job.title}</p>
          <p style={{ fontSize:13, color:"var(--text2)", margin:0 }}>{gapSkills.length} skills to learn · {job.sal}</p>
        </div>
        <Ring score={job.matchScore} size={54}/>
      </div>

      {gapSkills.length === 0 ? (
        <Card style={{ textAlign:"center", padding:"3rem" }}>
          <p style={{ fontSize:42, marginBottom:12 }}>🎉</p>
          <p style={{ fontWeight:700, fontSize:16 }}>You have all skills for {job.title}!</p>
          <p style={{ color:"var(--text2)" }}>Choose another role to find learning opportunities.</p>
        </Card>
      ) : (
        gapSkills.map((skill, si) => {
          const courses = getCourses(skill);
          const isCore = job.missingCore.includes(skill);
          const pcfg = PLAT;
          return (
            <div key={skill} className={`fade-up s${Math.min(si+1,6)}`}>
              {/* Skill label row */}
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                <SkillTag skill={skill} type="missing"/>
                {isCore && <span className="tag tr" style={{ fontSize:10 }}>⚡ Core skill</span>}
                <span style={{ fontSize:12, color:"var(--text3)" }}>— {courses.length} courses</span>
              </div>

              {/* Course cards */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))", gap:10 }}>
                {courses.map((course, ci) => {
                  const p = (PLAT[course.platform]||PLAT["default"]);
                  return (
                    <div key={ci} className="card cc"
                      style={{ display:"flex", flexDirection:"column", gap:12, transition:"all .22s", boxShadow:"var(--shadow)" }}>

                      {/* Platform + badges */}
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                          <div style={{ width:28, height:28, borderRadius:8, background:p.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>{p.emoji}</div>
                          <span style={{ fontSize:12, fontWeight:700, color:p.color }}>{course.platform}</span>
                        </div>
                        <div style={{ display:"flex", gap:5 }}>
                          {course.free && <span className="tag tg" style={{ fontSize:10 }}>FREE</span>}
                          <span className={`tag ${DIFF_CLS[course.diff]||"tgr"}`} style={{ fontSize:10 }}>{course.diff}</span>
                        </div>
                      </div>

                      {/* Title */}
                      <p style={{ fontWeight:700, fontSize:13, color:"var(--text)", margin:0, lineHeight:1.45 }}>{course.name}</p>

                      {/* Meta */}
                      <div style={{ display:"flex", gap:12, fontSize:12, color:"var(--text3)" }}>
                        <span>⏱ {course.dur}</span>
                        <span>★ {course.rating}</span>
                      </div>

                      {/* CTA */}
                      <a href={course.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration:"none", marginTop:"auto" }}>
                        <button className="btn btn-lime" style={{ width:"100%", justifyContent:"center", fontSize:13, padding:"9px 16px" }}>
                          Start Course →
                        </button>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   CAREER CHAT PAGE
═══════════════════════════════════════════════════ */
function CareerChatPage({ parsed, matches, chatMessages, setChatMessages, chatInput, setChatInput, chatEndRef }) {
  const [typing, setTyping] = useState(false);

  function send(inputOverride) {
    const text = (inputOverride || chatInput).trim();
    if (!text) return;
    setChatInput("");
    setChatMessages(m => [...m, { role:"user", text }]);
    setTyping(true);
    setTimeout(() => {
      const reply = careerResponse(text, parsed, matches);
      setChatMessages(m => [...m, { role:"assistant", text:reply }]);
      setTyping(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior:"smooth" }), 50);
    }, 650);
  }

  const QUICK = ["What skills am I missing?","Best job for my profile?","How to improve my resume?","Which certifications matter?","How to become a data scientist?","Tips for interviews?"];

  return (
    <div style={{ maxWidth:740, margin:"0 auto", display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      <SectionHead title="Career AI Advisor" sub="Smart career guidance — 100% offline, no API key needed" badge="Rules-based"/>

      <Card style={{ display:"flex", flexDirection:"column" }}>
        {/* Messages */}
        <div style={{ minHeight:380, maxHeight:420, overflowY:"auto", display:"flex", flexDirection:"column", gap:12, marginBottom:"1rem", paddingRight:4 }}>
          {chatMessages.length === 0 && (
            <div style={{ textAlign:"center", padding:"2rem 1rem", color:"var(--text2)" }}>
              <div style={{ fontSize:46, marginBottom:10 }}>💬</div>
              <p style={{ fontWeight:700, fontSize:16, marginBottom:4, color:"var(--text)" }}>Ask me anything about your career</p>
              <p style={{ fontSize:13, marginBottom:"1.25rem" }}>Skill gaps, job roles, salaries, courses, career roadmaps</p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center" }}>
                {QUICK.map(q => (
                  <button key={q} onClick={() => send(q)}
                    className="btn btn-outline btn-sm"
                    style={{ fontSize:12, fontWeight:500, borderRadius:99 }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {chatMessages.map((m, i) => (
            <div key={i} className="fade-in" style={{ display:"flex", flexDirection:m.role==="user"?"row-reverse":"row", gap:9, alignItems:"flex-start" }}>
              <div style={{
                width:30, height:30, borderRadius:"50%", flexShrink:0,
                background: m.role==="user" ? "rgba(200,241,53,.15)" : "var(--g-lime)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:12, fontWeight:700, color: m.role==="user"?"var(--lime)":"#0a0b0f"
              }}>
                {m.role==="user" ? "U" : "✦"}
              </div>
              <div style={{
                maxWidth:"82%", padding:"11px 15px", borderRadius:12,
                background: m.role==="user" ? "rgba(200,241,53,.07)" : "var(--bg3)",
                fontSize:13, lineHeight:1.75, color:"var(--text)",
                border: m.role==="assistant" ? "1px solid var(--border)" : "1px solid rgba(200,241,53,.2)",
                borderBottomRightRadius: m.role==="user" ? 3 : 12,
                borderBottomLeftRadius:  m.role==="assistant" ? 3 : 12
              }}>
                {renderMsg(m.text)}
              </div>
            </div>
          ))}

          {typing && (
            <div style={{ display:"flex", gap:9, alignItems:"center" }}>
              <div style={{ width:30,height:30,borderRadius:"50%",background:"var(--g-lime)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#0a0b0f" }}>✦</div>
              <div style={{ padding:"11px 15px",background:"var(--bg3)",borderRadius:12,border:"1px solid var(--border)",fontSize:13 }}>
                <span style={{ animation:"blink 1s infinite" }}>●</span>{" "}
                <span style={{ animation:"blink 1s .25s infinite" }}>●</span>{" "}
                <span style={{ animation:"blink 1s .5s infinite" }}>●</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef}/>
        </div>

        {chatMessages.length>0 && chatMessages.length<8 && (
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:"0.75rem" }}>
            {QUICK.slice(0,3).map(q=>(
              <button key={q} className="btn btn-ghost btn-sm" style={{ borderRadius:99, border:"1px solid var(--border)", fontSize:11 }} onClick={()=>send(q)}>{q}</button>
            ))}
          </div>
        )}

        <div style={{ display:"flex", gap:8, borderTop:"1px solid var(--border)", paddingTop:"1rem" }}>
          <input value={chatInput} onChange={e=>setChatInput(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()}
            placeholder="Ask about career path, skills, salary, interviews…"
            className="inp" style={{ flex:1 }}/>
          <button onClick={()=>send()} disabled={!chatInput.trim()||typing}
            className="btn btn-lime" style={{ flexShrink:0 }}>
            ➤ Send
          </button>
        </div>
      </Card>

      {/* Topic grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))", gap:10 }}>
        {[
          { icon:"📊", g:"var(--g-lime)",   t:"Skill gaps",     d:"Missing skills per role" },
          { icon:"💼", g:"var(--g-cyan)",   t:"Job strategy",   d:"Role roadmaps & timelines" },
          { icon:"💰", g:"var(--g-violet)", t:"Salary info",    d:"Ranges by role & level" },
          { icon:"📚", g:"var(--g-rose)",   t:"Learning paths", d:"What to study first" },
          { icon:"📝", g:"var(--g-lime)",   t:"Resume tips",    d:"ATS & formatting advice" },
          { icon:"🎯", g:"var(--g-amber)",  t:"Interview prep", d:"What employers look for" }
        ].map(f=>(
          <div key={f.t} className="card card-glow" style={{ cursor:"pointer", padding:"1rem" }}
            onClick={()=>send(`Tell me about ${f.t}`)}>
            <div style={{ width:34,height:34,borderRadius:9,background:f.g,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,marginBottom:8 }}>{f.icon}</div>
            <p style={{ fontWeight:700,fontSize:13,margin:"0 0 3px",color:"var(--text)" }}>{f.t}</p>
            <p style={{ fontSize:12,color:"var(--text2)",margin:0 }}>{f.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   HISTORY PAGE
═══════════════════════════════════════════════════ */
function HistoryPage({ history }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
      <SectionHead title="Analysis History" sub="Track your improvement over time"/>
      {history.length === 0 ? (
        <Card style={{ textAlign:"center", padding:"4rem" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>📋</div>
          <p style={{ fontWeight:700, fontSize:16, marginBottom:6 }}>No history yet</p>
          <p style={{ color:"var(--text2)" }}>Analyze a resume to start tracking progress</p>
        </Card>
      ) : history.map((h,i)=>(
        <div key={i} className="card fade-up" style={{ display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12 }}>
          <div style={{ display:"flex",alignItems:"center",gap:12 }}>
            <div style={{ width:38,height:38,borderRadius:"50%",background:"var(--g-lime)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:700,color:"#0a0b0f" }}>
              {(h.name||"?").charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight:600,margin:"0 0 2px",fontSize:14 }}>{h.name||"Resume"}</p>
              <p style={{ fontSize:12,color:"var(--text3)",margin:0 }}>🕓 {h.at}</p>
            </div>
          </div>
          <div style={{ display:"flex",gap:20 }}>
            {[["Resume",h.resumeScore+"%"],["ATS",h.ats_score+"%"],["Best Match",h.topScore+"%"],["Skills",h.skills?.length]].map(([label,val])=>(
              <div key={label} style={{ textAlign:"center" }}>
                <p style={{ fontSize:19,fontWeight:700,color:"var(--lime)",margin:0,fontFamily:"'Clash Display',sans-serif" }}>{val}</p>
                <p style={{ fontSize:11,color:"var(--text3)",margin:0,textTransform:"uppercase",letterSpacing:".4px" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage]                     = useState("upload");
  const [resumeText, setResumeText]         = useState("");
  const [parsed, setParsed]                 = useState(null);
  const [matches, setMatches]               = useState([]);
  const [selected, setSelected]             = useState(null);
  const [loading, setLoading]               = useState(false);
  const [loadMsg, setLoadMsg]               = useState("");
  const [history, setHistory]               = useState([]);
  const [chatMessages, setChatMessages]     = useState([]);
  const [chatInput, setChatInput]           = useState("");
  const chatEndRef = useRef();

  // Inject design system CSS
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = DS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  const MSGS = ["Reading resume structure…","Extracting skills with NLP…","Matching job roles…","Calculating skill gaps…","Building recommendations…"];

  function analyze() {
    if (!resumeText.trim()) return;
    setLoading(true);
    let i = 0; setLoadMsg(MSGS[0]);
    const iv = setInterval(() => { i=(i+1)%MSGS.length; setLoadMsg(MSGS[i]); }, 950);
    setTimeout(() => {
      const data = parseResumeLocally(resumeText);
      const ranked = JOB_ROLES.map(job => ({ ...job, ...calcMatch(data.skills, job) })).sort((a,b)=>b.matchScore-a.matchScore);
      setParsed(data); setMatches(ranked); setSelected(ranked[0]);
      setHistory(h => [{ ...data, topJob:ranked[0]?.title, topScore:ranked[0]?.matchScore, at:new Date().toLocaleString() }, ...h].slice(0,15));
      clearInterval(iv); setLoading(false); setPage("dashboard");
    }, 120);
  }

  const pp = { parsed, matches, selected, setSelected, resumeText, setResumeText, chatMessages, setChatMessages, chatInput, setChatInput, chatEndRef };

  return (
    <div className="dotbg" style={{ minHeight:"100vh" }}>
      <div className="orb1"/><div className="orb2"/>
      <div style={{ position:"relative", zIndex:1 }}>
        <Navbar page={page} setPage={setPage} parsed={parsed}/>
        <main style={{ maxWidth:1180, margin:"0 auto", padding:"1.75rem 1.5rem 4rem" }}>
          {page==="upload"    && <UploadPage    {...pp} onAnalyze={analyze} loading={loading} loadMsg={loadMsg}/>}
          {page==="dashboard" && parsed && <DashboardPage {...pp}/>}
          {page==="jobs"      && parsed && <JobsPage      {...pp}/>}
          {page==="skills"    && parsed && <SkillsPage    {...pp}/>}
          {page==="courses"   && parsed && <CoursesPage   {...pp}/>}
          {page==="chat"      && <CareerChatPage {...pp}/>}
          {page==="history"   && <HistoryPage history={history}/>}
        </main>
      </div>
    </div>
  );
}
