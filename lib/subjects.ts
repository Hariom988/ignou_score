// "CODE|Title|credits", one array per semester
const raw = [
  ["FEG02|Foundation Course in English-2|4","ECO01|Business Organization|4","BCS011|Computer Basics and PC Software|3","BCS012|Basic Mathematics|4","BCSL013|Computer Basics and PC Software Lab|2"],
  ["ECO02|Accountancy-1|4","MCS011|Problem Solving and Programming|3","MCS012|Computer Organization and Assembly Language Programming|4","MCS013|Discrete Mathematics|2","MCS015|Communication Skills|2","BCSL021|C Language Programming Lab|1","BCSL022|Assembly Language Programming Lab|1"],
  ["MCS014|Systems Analysis and Design|3","MCS021|Data and File Structures|4","MCS023|Introduction to Database Management Systems|3","BCS031|Programming in C++|3","BCSL032|C++ Programming Lab|1","BCSL033|Data and File Structures Lab|1","BCSL034|DBMS Lab|1"],
  ["BCS040|Statistical Techniques|4","MCS024|Object Oriented Technologies and Java Programming|3","BCS041|Fundamentals of Computer Networks|4","BCS042|Introduction to Algorithm Design|2","MCSL016|Internet Concepts and Web Design|2","BCSL043|Java Programming Lab|1","BCSL044|Statistical Techniques Lab|1","BCSL045|Introduction to Algorithm Design Lab|1"],
  ["BCS051|Introduction to Software Engineering|3","BCS052|Network Programming and Administration|3","BCS053|Web Programming|2","BCS054|Computer Oriented Numerical Techniques|3","BCS055|Business Communication|2","BCSL056|Network Programming and Administration Lab|1","BCSL057|Web Programming Lab|1","BCSL058|Computer Oriented Numerical Techniques Lab|1"],
  ["BCS062|E-Commerce|2","MCS022|Operating System Concepts and Networking Management|4","BCSL063|Operating System Concepts and Networking Management Lab|1","BCSP064|Project|8"],
];
const PASS_35 = ["FEG02", "ECO01", "ECO02", "BCS040"];
// Maximum the portal reports each mark out of. Default is 100.
const MAX: Record<string, { theory?: number }> = { BCS040: { theory: 50 } };

export const SUBJECTS = raw.flatMap((list, i) => list.map((row) => {
  const [code, title, credits] = row.split("|");
  return {
    code, title, credits: Number(credits), semester: i + 1,
    kind: code === "BCSP064" ? "project" : code.includes("SL") ? "lab" : "theory",
    min: PASS_35.includes(code) ? 35 : 40,
    theoryMax: MAX[code]?.theory ?? 100,
  };
}));