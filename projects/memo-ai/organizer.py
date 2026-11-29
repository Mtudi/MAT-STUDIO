"""Local-first heuristic note organizer. It does not call an external AI."""
import re

CATEGORIES={
 "Study":("study","research","exam","lecture","university","google scholar","دراسة","جامعة","بحث","امتحان","محاضرة"),
 "Work":("work","job","office","client","عمل","وظيفة","مكتب","زبون"),
 "Shopping":("buy","order","purchase","shein","اطلب","اشتري","شراء","مشتريات"),
 "Projects":("project","code","programming","website","app","برمجة","مشروع","موقع","تطبيق"),
 "Personal":("family","travel","health","doctor","دبي","سفر","شخصي","طبيب","عائلة"),
 "Ideas":("idea","concept","فكرة","اقتراح"),
}
ACTION=re.compile(r"^(?:[-*•☐□]\\s*)?(?:todo:?\\s*)?(?:buy|order|call|send|finish|create|build|study|read|book|print|change|update|check|ابحث|اطلب|اشتري|اطبع|غيّر|غير|راجع|اتصل|احجز|ادرس|أنشئ|سوي|سوّي|اكمل|افتح)\\b",re.I)

def classify(text:str)->str:
    lowered=text.casefold()
    scores={name:sum(1 for word in words if word in lowered) for name,words in CATEGORIES.items()}
    winner=max(scores,key=scores.get)
    return winner if scores[winner] else "Personal"

def clean_title(line:str)->str:
    return re.sub(r"^[\\s\\-_*•☐□]+","",line).strip()[:90] or "Untitled note"

def organize_text(source:str)->dict:
    lines=[x.strip() for x in source.splitlines() if x.strip()]
    if not lines:return {"title":"ملاحظة جديدة","category":"Personal","summary":"","tasks":[],"sections":[],"privacy":"local"}
    tasks=[]; notes=[]
    for line in lines:
        if line.startswith(("-","*","•","☐","□")) or ACTION.search(line):
            tasks.append(clean_title(line))
        else: notes.append(line)
    category=classify(source)
    return {"title":clean_title(lines[0]),"category":category,
      "summary":" · ".join(notes[:3])[:420] or "تم التقاط عناصر قابلة للتنفيذ من النص.",
      "tasks":tasks[:30],"sections":[{"category":category,"items":notes[:40]}],"privacy":"local"}
