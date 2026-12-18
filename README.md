# Claude 3D AI Film Generator V1

Starter scaffold for a low-cost, cloud-first AI educational video workflow.

## Important
- This is an orchestration scaffold, not a one-click free video generator.
- Image/video generation APIs may require credits or paid usage. Check current provider quotas before enabling them.
- Keep API keys in environment variables or a secret manager. Never paste keys into prompts, source files, or GitHub.
- The included renderer kit from the user's ZIP can remain as a procedural/backup renderer; it is not a substitute for generative video APIs.

## V1 workflow
1. Enter a topic and target duration.
2. Claude creates an Indonesian script and scene plan.
3. A visual prompt skill creates consistent image/video prompts per scene.
4. Generate keyframes with an image provider.
5. Animate keyframes with a video provider (manual upload first; API integration later).
6. Generate Indonesian narration.
7. Assemble clips, narration, and subtitles with FFmpeg in a cloud environment.
8. Review the final MP4 before publishing.

## Phone-first development
Use a browser-based cloud development environment (for example, GitHub Codespaces where available) from the phone. The phone is the control interface; rendering and file processing should run in the cloud.

## Setup
1. Upload/extract this project and the supplied `claude-animation-renderer-kit.zip` into a cloud workspace.
2. Open the project in Claude Code.
3. Add provider API keys only as environment secrets when needed.
4. Start with the script + storyboard stage before spending any image/video credits.

## V1 acceptance test
Topic: "Bagaimana retakan beton dapat diperbaiki?"
Output:
- Indonesian narration script (30–60 seconds)
- 6–8 scenes, each with one visual objective
- Consistent visual style and object descriptions
- Image prompt and image-to-video prompt for every scene
- Subtitle text with approximate timestamps
- Export checklist for a 9:16 MP4

No API is called automatically in this starter. Provider integrations should be added only after choosing providers and checking their current pricing/quotas.
