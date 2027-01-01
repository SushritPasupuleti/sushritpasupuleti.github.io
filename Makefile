VOICE_MODEL = am_adam

install:
	@echo "Installing audio-blogs dependencies with uv..."
	@uv sync
	@echo "Done. Activate the venv with: source .venv/bin/activate"

audio:
	@uv run python generate_audio_blogs.py --blogs-dir web/public/blogs --output-dir web/public/audio-blogs --voice am_adam

audio-fast:
	@uv run python generate_audio_blogs.py --blogs-dir web/public/blogs --output-dir web/public/audio-blogs --voice am_adam --no-ollama

audio-overwrite:
	@uv run python generate_audio_blogs.py --blogs-dir web/public/blogs --output-dir web/public/audio-blogs --voice am_adam --overwrite

# Download the Kokoro model + default voice to disk without running the full pipeline.
# Re-running this is safe — files already present are skipped.
audio-model-download:
	@uv run python download_kokoro_models.py

audio-clean:
	@echo "Removing generated audio-blogs directory..."
	@rm -rf audio-blogs
	@echo "Removed audio-blogs/"

.PHONY: install audio audio-fast audio-overwrite audio-model-download audio-clean

audio-model-pull:
	@echo "Pulling latest Ollama model for audio generation..."
	@ollama pull llama3.2
	@echo "Pulled latest model."

audio-model-remove:
	@echo "Removing Ollama model for audio generation..."
	@ollama remove llama3.2
	@echo "Removed model."

# ── Blog OG summaries ────────────────────────────────────────────────────────

summaries:
	@uv run python generate_blog_summaries.py

summaries-overwrite:
	@uv run python generate_blog_summaries.py --overwrite

summaries-fast:
	@uv run python generate_blog_summaries.py --no-ollama

summaries-clean:
	@echo "Removing generated blog-summaries directory..."
	@rm -rf web/public/blog-summaries
	@echo "Removed web/public/blog-summaries/"

.PHONY: summaries summaries-overwrite summaries-fast summaries-clean

# ── Repository consistency ──────────────────────────────────────────────────

check-repo:
	@node tools/check-theme-contrast.js
	@node tools/check-repo-parity.js

help:
	@echo "check-repo       Check the tracked Pages payload and résumé parity"
	@echo "check-theme      Check palette text contrast for both color modes"
	@echo "web prepare      Build and refresh the GitHub Pages export"
	@echo "resume default   Regenerate and compile the résumé PDF"
	@echo "summaries        Generate blog summaries (requires the configured AI pipeline)"
	@echo "audio            Generate blog audio (requires the configured audio pipeline)"

check-theme:
	@node tools/check-theme-contrast.js

.PHONY: check-repo check-theme help
