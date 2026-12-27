const $ = id => document.getElementById(id);
let questions = [];

const fields = ["institution","department","subject","subjectCode","examTitle","academicYear","examDate","duration","totalMarks","instructions"];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function addQuestion(text="", marks=5, section="Part A") {
  questions.push({id:Date.now()+Math.random(), text, marks, section});
  renderQuestions(); renderPreview();
}
function renderQuestions() {
  $("questionList").innerHTML = questions.map((q,i)=>`
    <div class="question-card" data-id="${q.id}">
      <div class="question-card-head"><strong>Question ${i+1}</strong><button class="remove-btn" data-remove="${q.id}">Remove</button></div>
      <div class="question-fields">
        <label class="qtext">Question text<textarea rows="2" data-field="text" placeholder="Enter your question...">${escapeHTML(q.text)}</textarea></label>
        <label>Section<input data-field="section" value="${escapeHTML(q.section)}" placeholder="Part A"></label>
        <label>Marks<input data-field="marks" type="number" min="0" value="${escapeHTML(q.marks)}"></label>
      </div>
    </div>`).join("");
  $("emptyState").style.display = questions.length ? "none" : "block";
}
function renderPreview() {
  const val = id => escapeHTML($(id).value || "");
  const date = $("examDate").value ? new Date($("examDate").value+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "________________";
  const grouped = {};
  questions.forEach(q => { const key=q.section.trim() || "Questions"; (grouped[key] ||= []).push(q); });
  let questionHTML = "";
  Object.entries(grouped).forEach(([section,items])=>{
    questionHTML += `<section class="paper-section"><h4>${escapeHTML(section)}</h4>`;
    items.forEach((q,i)=> questionHTML += `<div class="paper-question"><span>${i+1}.</span><span>${escapeHTML(q.text || "Question text will appear here.")}</span><span class="marks">[${escapeHTML(q.marks)}]</span></div>`);
    questionHTML += `</section>`;
  });
  $("paperContent").innerHTML = `
    <header class="paper-header">
      ${val("institution") ? `<h2>${val("institution")}</h2>` : ""}
      ${val("department") ? `<p>${val("department")}</p>` : ""}
      <h3>${val("examTitle") || "Examination"}</h3>
      <p><strong>${val("subject") || "Subject Name"}</strong>${val("subjectCode") ? " · "+val("subjectCode") : ""}</p>
      ${val("academicYear") ? `<p>Academic Year: ${val("academicYear")}</p>` : ""}
    </header>
    <div class="paper-meta"><span>Date: ${date}</span><span>Duration: ${val("duration")}</span><span>Max. Marks: ${val("totalMarks")}</span></div>
    ${val("instructions") ? `<div class="paper-instructions"><strong>Instructions:</strong>${val("instructions")}</div>` : ""}
    ${questionHTML || `<p class="no-paper-questions">Your questions will appear here.</p>`}
    <footer class="paper-footer">*** ALL THE BEST ***</footer>`;
}

$("addQuestionBtn").addEventListener("click",()=>addQuestion());
$("questionList").addEventListener("input",e=>{
  const card=e.target.closest(".question-card"); if(!card) return;
  const q=questions.find(x=>String(x.id)===card.dataset.id); if(!q) return;
  const field=e.target.dataset.field; if(!field) return;
  q[field]=field==="marks" ? e.target.value : e.target.value;
  renderPreview();
});
$("questionList").addEventListener("click",e=>{
  const id=e.target.dataset.remove; if(!id) return;
  questions=questions.filter(q=>String(q.id)!==id); renderQuestions(); renderPreview();
});
fields.forEach(id=>$(id).addEventListener("input",renderPreview));
$("printBtn").addEventListener("click",()=>window.print());
$("sampleBtn").addEventListener("click",()=>{
  questions=[
    {id:1,section:"PART A – Short Answer Questions",text:"Define a database management system.",marks:2},
    {id:2,section:"PART A – Short Answer Questions",text:"What is a primary key?",marks:2},
    {id:3,section:"PART A – Short Answer Questions",text:"List any two advantages of normalization.",marks:2},
    {id:4,section:"PART B – Descriptive Questions",text:"Explain the different types of database relationships with suitable examples.",marks:10},
    {id:5,section:"PART B – Descriptive Questions",text:"Describe the ACID properties of a database transaction.",marks:10}
  ]; renderQuestions(); renderPreview();
});
$("resetBtn").addEventListener("click",()=>{
  if(!confirm("Clear all exam details and questions?")) return;
  fields.forEach(id=>{ if(id==="examTitle") $(id).value="Internal Assessment Test"; else if(id==="duration") $(id).value="3 Hours"; else if(id==="totalMarks") $(id).value="100"; else if(id==="instructions") $(id).value="Answer all questions. Write clearly and number your answers correctly."; else $(id).value="";});
  questions=[]; renderQuestions(); renderPreview();
});
renderQuestions(); renderPreview();
