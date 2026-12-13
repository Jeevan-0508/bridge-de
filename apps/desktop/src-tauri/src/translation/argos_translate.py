import json
import sys

from argostranslate import translate

for line in sys.stdin:
    try:
        request = json.loads(line)
        translated = translate.translate(
            request["text"], request["source_language"], request["target_language"]
        )
        response = {"ok": True, "text": translated}
    except Exception as error:
        response = {"ok": False, "error": str(error)}
    print(json.dumps(response, ensure_ascii=False), flush=True)
