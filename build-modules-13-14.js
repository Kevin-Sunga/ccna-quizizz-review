const fs = require("node:fs");
const keys = [3,2,1,1,2,1,[2,3],1,4,1,3,[1,2],1,[1,3,4],1,1,1,null,2,[1,4],3,3,2,2,4,1,[2,5],2,1,4,2,1,3,null,3,4,3,4,3,3,[2,3,4],2,1,3,2,1,1,3,4];
const source = fs.readFileSync("source-modules-13-14.txt", "utf8");
const blocks = source.split(/\r?\n(?=\d+\. )/).slice(1);
const bank = blocks.map(block => {
  const number = Number(block.match(/^\d+/)[0]);
  const [body, ...explanation] = block.split("Explanation:");
  const lines = body.split(/\r?\n/).filter(line => line.trim() && line.trim() !== "freestar");
  const question = lines.shift();
  const choices = number === 34 ? [] : lines;
  const matching = number === 34 ? {
    targets: lines.map(line => line.split("\t")[0]),
    options: lines.map(line => line.split("\t").slice(1).join("\t")),
    answers: Object.fromEntries(lines.map(line => [line.split("\t")[0], line.split("\t").slice(1).join("\t")]))
  } : null;
  const selected = keys[number - 1];
  const answers = selected == null ? [] : (Array.isArray(selected) ? selected : [selected]).map(index => choices[index - 1]);
  let note = explanation.length ? "Explanation:" + explanation.join("Explanation:") : "";
  if ([2,3].includes(number)) note += "\n\nReview note: The supplied explanation repeats unrelated cloud-service text.";
  if (number === 22) note += "\n\nReview note: This key follows the pasted reviewer. Salt states/SLS files define desired state; pillars primarily supply configuration data.";
  if (number === 18) note += "\n\nMissing exhibit: This pasted item cannot be scored reliably.";
  return {id: "Modules 13-14-" + number, module: "Modules 13-14", number,
    topic: /Topic 14\./.test(note) ? "Network Automation" : "Network Virtualization",
    question, choices, answers, matching, images: [], explanation: note.trim(),
    gradable: Boolean(matching || answers.length), raw: block};
});
fs.writeFileSync("questions-modules-13-14.js", "window.QUESTION_BANK.push(..."+JSON.stringify(bank,null,2)+");\n");
console.log("Imported",bank.length,"questions;",bank.filter(q=>q.gradable).length,"scored");
