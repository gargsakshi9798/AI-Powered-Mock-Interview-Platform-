const TECH_SKILLS = [
  "html",
  "css",
  "javascript",
  "react",
  "node",
  "express",
  "mongodb",
  "sql",
  "python",
  "java",
  "c++",
  "dsa",
  "dbms",
  "os",
  "api",
  "git",
  "github",
  "tailwind",
  "machine learning",
  "ai"
];

function extractSkills(text = "") {
  const lowerText = text.toLowerCase();

  return TECH_SKILLS.filter((skill) => lowerText.includes(skill));
}

function extractProjects(text = "") {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => {
      const lowerLine = line.toLowerCase();
      return lowerLine.includes("project") || lowerLine.includes("clone") || lowerLine.includes("website");
    })
    .slice(0, 5);
}

function analyzeResumeAndJD(resume, jd) {
  const resumeSkills = extractSkills(resume);
  const jdSkills = extractSkills(jd);
  const matchedSkills = resumeSkills.filter((skill) => jdSkills.includes(skill));
  const missingSkills = jdSkills.filter((skill) => !resumeSkills.includes(skill));

  const roleRelevance = jdSkills.length
    ? Math.round((matchedSkills.length / jdSkills.length) * 100)
    : 50;

  return {
    resumeSkills,
    jdSkills,
    matchedSkills,
    missingSkills,
    projects: extractProjects(resume),
    roleRelevance
  };
}

module.exports = {
  analyzeResumeAndJD
};
