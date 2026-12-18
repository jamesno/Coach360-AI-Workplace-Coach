/* Coach360's deterministic, no-network guided demo engine. */
(function(root) {
  "use strict";
  const modes = {
    meeting: {
      title: "Prepare for a 1:1", description: "Get clear on the outcome, organize your thoughts, and leave with a useful follow-up plan.",
      number:"01", steps:["Set direction","Prepare agenda","Rehearse","Follow up"],
      goal:"Discuss my career progression with my manager.",
      context:"I completed a reporting improvement project. I want specific feedback and a development opportunity.",
      replies:["Help me make an agenda","Rehearse the conversation","Create a follow-up plan"]
    },
    practice: {
      title: "Practice a professional skill", description: "Work through a realistic scenario, reflect on your response, and rehearse a stronger approach.",
      number:"02", steps:["Choose skill","Role-play","Reflect","Improve"],
      goal:"Explain a technical issue clearly to a nontechnical manager.",
      context:"A recurring service outage has affected users. The cause is still being investigated.",
      replies:["Give me the first scenario","Let me retry","Give me an improvement plan"]
    },
    task: {
      title: "Turn a task into a workflow", description: "Clarify requirements, break work into manageable milestones, and validate the deliverable.",
      number:"03", steps:["Define scope","Plan work","Execute","Validate"],
      goal:"Create a root cause analysis for a production outage.",
      context:"Need a concise report for stakeholders by Friday. Available: incident timeline, logs, and support notes.",
      replies:["Build a checklist","Review my risks","Create validation criteria"]
    }
  };
  const styles = {
    "Supportive & direct": "Focus on practical progress rather than perfection.",
    "Socratic": "Before deciding, ask yourself what evidence would change your approach.",
    "Step-by-step": "Complete one step at a time before moving to the next.",
    "Challenging": "Be precise: distinguish evidence, assumptions, and measurable results."
  };
  const trim = (value, limit = 2000) => String(value || "").trim().slice(0,limit);
  function initial(profile) {
    const goal = trim(profile.goal,600), role=trim(profile.role,80);
    const context = trim(profile.context,2000);
    const header = "Goal: " + goal + "\nRole: " + role + "\n" + (styles[profile.style] || styles["Supportive & direct"]) + "\n\n";
    const contextLine = context ? "Use the context you provided as a starting point; verify any details before sharing them.\n\n" : "We have not established the facts yet; bring specific examples where possible.\n\n";
    if(profile.mode === "meeting") return header + "YOUR MEETING PLAN\n1. Define one desired outcome and why it matters.\n2. Bring two relevant, verifiable examples.\n3. Ask for feedback and a specific decision or next step.\n4. Agree on a follow-up date.\n\n" + contextLine + "Try opening with: “I'd like to align on " + goal.charAt(0).toLowerCase()+goal.slice(1) + " and agree on a practical next step.”\n\nWhat would make this conversation successful?";
    if(profile.mode === "practice") return header + "ROLE-PLAY SCENARIO\nImagine a stakeholder asks you to demonstrate this skill under realistic time pressure. They want a clear recommendation, the evidence behind it, and the next step.\n\n" + contextLine + "Respond as you would in the workplace. I’ll give you a structured reflection checklist, then invite you to try again.\n\nStakeholder: “Can you explain your approach and what you recommend we do next?”";
    return header + "WORKFLOW PLAN\n1. Clarify the deliverable, audience, deadline, and decision it supports.\n2. List the inputs you have and any missing information.\n3. Break the work into milestones: gather, analyze, draft, review, finalize.\n4. Identify an owner and acceptance criteria for each milestone.\n5. Validate results with the relevant stakeholder.\n\n" + contextLine + "What deadline, dependencies, or constraints should we account for?";
  }
  function reply(profile, messages, text) {
    const t=trim(text).toLowerCase(), n=messages.filter(m=>m.role==="user").length;
    if(profile.mode==="meeting"){
      if(/follow.up|action plan|next steps/.test(t)||n>=3) return "FOLLOW-UP PLAN\n• Summarize the agreed outcome and any open questions.\n• List each action with a named owner and target date.\n• Record what evidence or feedback is still needed.\n• Propose the next check-in.\n\nDRAFT: Thanks for meeting today. My understanding is [agreement]. I will [action] by [date]. Could you confirm [open item]?\n\nReplace each bracket with a verified detail before sending. What would you like to refine?";
      if(/agenda/.test(t)) return "30-MINUTE AGENDA\n0–5 min — confirm the goal and priorities.\n5–15 min — share two concrete examples and any barriers.\n15–25 min — invite feedback, discuss options, and ask for a decision.\n25–30 min — confirm actions and follow-up date.\n\nBring evidence, not assumptions. Which example will you lead with?";
      return "REHEARSAL\nManager: “I understand that this matters to you. What specific outcome are you asking for, and what evidence supports it?”\n\nTry responding in three parts: desired outcome, one concrete example, and a reasonable next step. Keep it respectful and concise. I can help you structure the follow-up after your response.";
    }
    if(profile.mode==="practice"){
      if(/improvement plan|development plan/.test(t)||n>=3) return "PRACTICE PLAN\n• Pick one behavior to improve, such as clarity or listening.\n• Rehearse a 60-second response using situation, action, and result.\n• Ask a trusted colleague for specific feedback.\n• Repeat with a new scenario and compare your self-reflection.\n\nSuccess criterion: a listener can accurately repeat your main point and next step. This is a practice guide, not an independently validated rating.";
      if(/scenario|retry|try again/.test(t)) return "ROLE-PLAY\nStakeholder: “We have limited time. Tell me what you know, what is still uncertain, and what you need from me.”\n\nAnswer in your own words. Lead with the recommendation, support it with a fact, and end with a clear ask.";
      return "REFLECTION CHECKLIST\nReview your response against these criteria:\n• Clarity — did you state the main point up front?\n• Evidence — did you distinguish verified facts from unknowns?\n• Empathy — did you consider the stakeholder’s needs?\n• Action — did you identify a concrete next step?\n\nThis guided demo does not independently grade or interpret your answer. Pick one criterion, revise your answer, and try again.";
    }
    if(/risk|dependenc/.test(t)) return "RISK REVIEW\n• Missing inputs: identify data owners and confirm availability.\n• Scope changes: write the deliverable and exclusions.\n• Timing: identify the earliest blocking dependency and create checkpoints.\n• Quality: put review and validation before submission.\n\nFor each risk, record likelihood, impact, mitigation, and owner. Which dependency is most uncertain?";
    if(/validat|criteria|review/.test(t)||n>=3) return "VALIDATION CHECKLIST\n□ Deliverable answers the original objective.\n□ Required inputs have been checked and assumptions documented.\n□ Findings are supported by evidence.\n□ Dates, calculations, and references are verified.\n□ Stakeholder review is completed or explicitly scheduled.\n\nNo task has been marked complete automatically; confirm each item yourself.";
    return "EXECUTION CHECKLIST\n□ Confirm scope, deadline, and expected output.\n□ Gather available inputs and list gaps.\n□ Choose the approach; document assumptions.\n□ Produce a draft using the agreed format.\n□ Review against the acceptance criteria.\n□ Share for human approval.\n\nWhich step should we flesh out first?";
  }
  const api={modes,initial,reply,trim};
  if(typeof module !== "undefined" && module.exports) module.exports=api;
  else root.CoachEngine=api;
})(typeof globalThis !== "undefined" ? globalThis : this);
