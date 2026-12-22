import json
import subprocess
import sys
import tempfile
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
DATA = json.loads((BASE / "missions.json").read_text())
HARNESS = (BASE / "runtime/CheckHarness.java").read_text()
CLASSES = ["Frammento", "Inventario", "Nodo", "Pila", "Coda", "ListaConcatenata", "Main", "GhiaccioIO", "Scenario"]
failures = []
HAS_SOLUTIONS = (BASE / "soluzioni").is_dir()


def run(command, cwd, timeout=30):
    return subprocess.run(command, cwd=cwd, capture_output=True, text=True, timeout=timeout)


def harness_for(chapter, classes):
    bridge = "static Class<?> clazz(String n) throws Exception {\n"
    for name in classes:
        bridge += f'        if (n.equals("{name}")) return {name}.class;\n'
    bridge += "        return Class.forName(n);\n    }"
    tests = "\n".join(f"        test({i},()->{{{test}}});" for i, test in enumerate(chapter["tests"]))
    return HARNESS.replace("// INSERT_BRIDGE", bridge).replace("// INSERT_TESTS", tests)


def compile_project(directory):
    sources = [str(path) for path in directory.glob("*.java")]
    return run(["javac", *sources], directory)


def check_chapter(chapter, index):
    files = {}
    starters = {}
    for previous in DATA[:index]:
        for name in previous.get("files", [previous["file"]]):
            solution = BASE / "soluzioni" / name
            if solution.exists():
                files[name] = solution.read_text()
        if "starters" in previous:
            starters.update(previous["starters"])
        elif "starter" in previous:
            starters[previous["file"]] = previous["starter"]
    if not HAS_SOLUTIONS:
        print(f"{chapter['id']}: soluzioni assenti (restano solo sul computer del docente), test del capitolo saltati")
    else:
        with tempfile.TemporaryDirectory(prefix=f"jm03-{chapter['id']}-") as temporary:
            directory = Path(temporary)
            for name, source in files.items():
                (directory / name).write_text(source)
            (directory / "CheckHarness.java").write_text(harness_for(chapter, [name[:-5] for name in files]))
            compiled = compile_project(directory)
            if compiled.returncode:
                failures.append(f"{chapter['id']}: compilazione soluzioni: {compiled.stderr}")
                return
            result = run(["java", "CheckHarness"], directory)
            lines = [line for line in result.stdout.splitlines() if line.startswith("@TEST\t")]
            failed = [line for line in lines if "\tFAIL\t" in line]
            if result.returncode or len(lines) != len(chapter["tests"]) or failed:
                failures.append(f"{chapter['id']}: test: {result.stdout}{result.stderr}")
            else:
                print(f"{chapter['id']}: {len(lines)}/{len(chapter['tests'])} test superati")
    with tempfile.TemporaryDirectory(prefix=f"jm03-starter-{chapter['id']}-") as temporary:
        directory = Path(temporary)
        for name, source in starters.items():
            (directory / name).write_text(source)
        compiled = compile_project(directory)
        if compiled.returncode:
            failures.append(f"{chapter['id']}: compilazione starter: {compiled.stderr}")
        else:
            print(f"{chapter['id']}: starter compilato")


def check_final():
    if not HAS_SOLUTIONS:
        print("cuore: soluzioni assenti (restano solo sul computer del docente), test finale saltato")
        return
    chapter = DATA[-1]
    with tempfile.TemporaryDirectory(prefix="jm03-finale-") as temporary:
        directory = Path(temporary)
        for source in (BASE / "soluzioni").glob("*.java"):
            (directory / source.name).write_text(source.read_text())
        for name in ["GhiaccioIO.java", "Scenario.java"]:
            (directory / name).write_text((BASE / "runtime" / name).read_text())
        (directory / "CheckHarness.java").write_text(harness_for(chapter, CLASSES))
        compiled = compile_project(directory)
        if compiled.returncode:
            failures.append(f"cuore: compilazione finale: {compiled.stderr}")
            return
        result = run(["java", "CheckHarness"], directory)
        lines = [line for line in result.stdout.splitlines() if line.startswith("@TEST\t")]
        if result.returncode or len(lines) != len(chapter["tests"]) or any("\tFAIL\t" in line for line in lines):
            failures.append(f"cuore: test di metodo: {result.stdout}{result.stderr}")
        else:
            print(f"cuore: {len(lines)}/{len(chapter['tests'])} test di metodo superati")
        scenarios = {}
        for mode in ["normal", "missing", "invalid", "eof", "lantern", "last"]:
            result = run(["java", "Scenario", mode], directory)
            events = [line.split("\t")[1:] for line in result.stdout.splitlines() if line.startswith("@JM\t")]
            scenarios[mode] = events
            if result.returncode:
                failures.append(f"cuore/{mode}: {result.stderr}")
        normal = scenarios.get("normal", [])
        outcomes = [event for event in normal if event[0] == "ESITO"]
        if not outcomes or outcomes[-1][1] != "VITTORIA":
            failures.append("cuore/normal: manca VITTORIA")
        if len([event for event in normal if event[0] == "RACCOLTA"]) != 4:
            failures.append("cuore/normal: attesi quattro RACCOLTA")
        purified = [event[1] for event in normal if event[0] == "PURIFICATO"]
        if purified != ["Galleria Ovest", "Galleria Est", "Ponte Spezzato", "Vicolo Cieco"]:
            failures.append(f"cuore/normal: ordine FIFO errato: {purified}")
        if not any(event[0] == "CUORE" and event[1] == "true" and event[2] == "true" for event in normal):
            failures.append("cuore/normal: Cuore/portale non attivati")
        states = [event for event in normal if event[0] == "STATO"]
        if not states or states[-1][1] != "0" or states[-1][5] != "true" or states[-1][6] != "true":
            failures.append("cuore/normal: stato finale non coerente")
        missing = scenarios.get("missing", [])
        if any(event[0] == "CUORE" for event in missing):
            failures.append("cuore/missing: Cuore attivato con frammenti mancanti")
        if not any(event[0] == "AVVISO" for event in missing):
            failures.append("cuore/missing: diagnostico frammenti assente")
        for mode in ["invalid", "eof"]:
            events = scenarios.get(mode, [])
            outcomes = [event for event in events if event[0] == "ESITO"]
            if not outcomes or outcomes[-1][1] != "IN_CORSO":
                failures.append(f"cuore/{mode}: atteso IN_CORSO")
        if not any(event[0] == "AVVISO" for event in scenarios.get("invalid", [])):
            failures.append("cuore/invalid: input non valido non diagnosticato")
        for mode, expected in [("lantern", "SCONFITTA"), ("last", "VITTORIA")]:
            events = scenarios.get(mode, [])
            if [event[1] for event in events if event[0] == "ESITO"][-1:] != [expected]:
                failures.append(f"cuore/{mode}: atteso {expected}")
            if [event[1] for event in events if event[0] == "LANTERNA"] != [str(n) for n in range(30, -1, -1)]:
                failures.append(f"cuore/{mode}: passi della lanterna errati")
        if not any(failure.startswith("cuore") for failure in failures):
            print("cuore: scenari normal, missing, invalid, eof, lantern e last superati")


for index, chapter in enumerate(DATA[:5], 1):
    check_chapter(chapter, index)
check_final()
if failures:
    for failure in failures:
        print(failure, file=sys.stderr)
    sys.exit(1)
print("Tutti i test Java della missione 03 sono superati.")
