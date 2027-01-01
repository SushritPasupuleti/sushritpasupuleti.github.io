.DEFAULT_GOAL := default

generate:
	node generate.js

check:
	node generate.js --check

default: generate
	pdflatex resume.tex

.PHONY: generate check default
