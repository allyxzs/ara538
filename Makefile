.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara538 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara538 demo

grafico:
	./bin/ara538 grafico > assets/grafico.svg

serve:
	./bin/ara538 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara538 grafico > /tmp/ara538-grafico-check.svg
	diff assets/grafico.svg /tmp/ara538-grafico-check.svg
	./bin/ara538 demo > /dev/null

clean:
	rm -rf node_modules dist
