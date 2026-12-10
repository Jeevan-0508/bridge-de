import sys

from argostranslate import translate


source_language, target_language = sys.argv[1:3]
source_text = sys.stdin.read()
translated = translate.translate(source_text, source_language, target_language)
sys.stdout.write(translated)
