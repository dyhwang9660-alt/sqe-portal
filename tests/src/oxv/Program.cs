using System; using System.Linq; using DocumentFormat.OpenXml; using DocumentFormat.OpenXml.Packaging; using DocumentFormat.OpenXml.Validation;
int bad = 0;
foreach (var f in args) {
  try {
    using var d = SpreadsheetDocument.Open(f, false);
    var e = new OpenXmlValidator(FileFormatVersions.Microsoft365).Validate(d).ToList();
    Console.WriteLine((e.Count > 0 ? "NG " : "ok ") + f + "  오류 " + e.Count); if (e.Count > 0) bad++;
    foreach (var g in e.GroupBy(x => x.Part?.Uri + " | " + x.Description).Take(8)) Console.WriteLine("     x" + g.Count() + " " + g.Key + " @ " + g.First().Path?.XPath);
  } catch (Exception x) { bad++; Console.WriteLine("NG " + f + " 열기 실패 " + x.Message); }
}
Console.WriteLine("문제 있는 파일 " + bad); return bad;
