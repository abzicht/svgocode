# SVGOCODE Terminal Program { { {
builddir=build
name=svgocode
target=$(builddir)/$(name)
target_dbg=$(builddir)/$(name)-dbg
go_files=$(wildcard ./*.go ./**/*.go)

BUILDLDFLAGS?=-ldflags="-s -w"
DEBUGLDFLAGS?=
TESTFLAGS?=
# } } } SVGOCODE Terminal Program

# Website and WASM stuff { { {
webname=svgocode.wasm
webdir=$(name)-web
webstaticdir=$(webdir)/static
webbuilddir=$(webstaticdir)/build
hugobuilddir=$(webdir)/public
targetwasm=$(webbuilddir)/$(webname)
targetweb=$(hugobuilddir)
wasmjs=$(webbuilddir)/wasm_exec.js
weblogo=$(webbuilddir)/svgocode.png
bootstrap_css_src=https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css
bootstrap_js_src=https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css
bootstrap_css=$(webbuilddir)/bootstrap.min.css
bootstrap_js=$(webbuilddir)/bootstrap.bundle.min.js

wasm_files=$(wildcard $(webdir)/wasm/*.go $(webdir)/wasm/**/*.go)
web_files=$(wildcard $(webdir)/static/* $(webdir)/static/**/* $(webdir)/content/* $(webdir)/content/**/* $(webdir)/layouts/* $(webdir)/layouts/**/* )

# } } }


all: $(target)

# SVGOCODE Terminal Program { { {
install:
	go install $(BUILDLDFLAGS) .

$(builddir):
	make $@

$(target): $(builddir) $(go_files)
	# Remove debug information from the build
	go build $(BUILDLDFLAGS) -o $@ main.go

$(target_dbg): $(builddir) $(go_files)
	# Keep debug information in the build
	go build $(DEBUGLDFLAGS) -o $@ main.go

test: 
	go test $(TESTFLAGS) ./...

run: $(target)
	# Run a clean build
	./$(target)

dev: $(target_dbg)
	# Run with debug info
	./$(target_dbg) -v 5

gdb: $(target_dbg)
	# Run via GDB
	gdb $(target_dbg)

# } } } SVGOCODE Terminal Program

# Website and WASM stuff { { {

$(webbuilddir):
	-mkdir $@

$(weblogo): $(notdir $(weblogo))
	cp $< $@

$(bootstrap_css): $(webbuilddir)
	curl $(bootstrap_css_src) > $@
$(bootstrap_js): $(webbuilddir)
	curl $(bootstrap_js_src) > $@

$(wasmjs): $(webbuilddir)
	cp "$$(go env GOROOT)/lib/wasm/wasm_exec.js" $@

$(targetwasm): $(go_files) $(wasm_files) $(wasmjs)
	GOOS=js GOARCH=wasm go build -o $@ ./$(webdir)/wasm

$(targetweb): $(targetwasm) $(web_files) $(weblogo) $(bootstrap_css) $(bootstrap_js)
	hugo --source $(webdir)

web: $(targetweb)

run_web: $(targetweb)
	hugo --source $(webdir) server

# } } }

clean:
	# Remove temporary files
	-rm tags
	-rm $(target) $(target_dbg)
	-rmdir $(builddir)
	-rm -rf $(hugobuilddir)

.PHONY:build build-dev run install clean gdb dev
