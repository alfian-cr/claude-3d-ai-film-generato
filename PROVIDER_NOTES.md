# Provider integration notes

V1 deliberately starts without automatic API calls.

Before implementing an adapter, verify the provider's current:
- API availability for the user's region/account
- pricing and free-tier quota
- image/video duration and resolution limits
- asynchronous job polling method
- output download method
- commercial-use and content terms

Recommended adapter boundaries:
- `script_provider`: topic -> script/storyboard JSON
- `image_provider`: scene prompt -> keyframe image
- `video_provider`: keyframe + motion prompt -> video clip
- `voice_provider`: narration text -> audio
- `assembler`: clips + audio + subtitles -> MP4

Do not hard-code provider-specific assumptions into the storyboard format. Keep provider adapters replaceable.
