#define TSF_IMPLEMENTATION
#include "tsf.h"

void instrument(tsf *synth, int channel, int program, float pan, float volume) {
    tsf_channel_set_presetnumber(synth, channel, program, 0);
    tsf_channel_set_pan(synth, channel, pan);
    tsf_channel_set_volume(synth, channel, volume);
}

tsf *open_bank(const char *path) {
    tsf *synth = tsf_load_filename(path);
    if (!synth) return NULL;
    tsf_set_output(synth, TSF_STEREO_INTERLEAVED, 44100, 0);
    instrument(synth, 0, 49, .65f, .65f); /* sustained strings */
    instrument(synth, 1, 45, .29f, .74f); /* pizzicato strings */
    instrument(synth, 2, 60, .39f, .93f); /* French horns */
    instrument(synth, 3, 42, .55f, .67f); /* cellos */
    instrument(synth, 4, 47, .52f, .95f); /* timpani */
    instrument(synth, 5, 52, .46f, .57f); /* choir */
    instrument(synth, 6, 48, .67f, .72f); /* marcato strings */
    instrument(synth, 7, 61, .47f, .64f); /* brass section */
    instrument(synth, 8, 46, .72f, .82f); /* harp */
    return synth;
}
