//
// Created by x1y2z on 11.01.2023.
//

#include "TextureDatabaseRuntime.h"
#include "../vendor/armhook/patch.h"
#include <GLES2/gl2.h>
#include <cstdio>
#include <cstring>
#include <string>

// Horizon RP guard (logcat 2026-12-23): when the downloaded texdb cache is
// missing, libGTASA's TextureDatabaseRuntime::Load() cannot open
// texdb/<name>/<name>.txt, no database gets registered, and the very next
// GetTexture() call (from CFont::Initialise via CTxdStore::TxdStoreFindCB)
// dereferences a null database -> SIGSEGV at 0x110 in the NVEvent thread.
// The Java launcher now refuses to start the engine until texdb exists,
// and this native guard is the second line of defense: never call into
// libGTASA for a database whose descriptor file is absent on disk.
// g_pszStorage is "<externalFilesDir>/" (set from WarMedia), the same
// root the Java side downloads texdb/ into.
static bool HorizonTexdbPresent(const char *withName) {
    if (!withName || !g_pszStorage) return false;
    char path[1024];
    std::snprintf(path, sizeof(path), "%stexdb/%s/%s.txt", g_pszStorage, withName, withName);
    FILE *f = std::fopen(path, "rb");
    if (!f) return false;
    std::fclose(f);
    return true;
}

// Some devices are classified as ETC by the launcher, but the live cache
// channel does not publish ETC variants. Verify the complete payload pair
// before asking libGTASA to load DXT, otherwise retain the engine's choice.
static bool HorizonTexdbVariantPresent(const char *withName, const char *format) {
    if (!withName || !format || !g_pszStorage) return false;
    const char *extensions[] = {"dat", "tmb"};
    for (const char *extension : extensions) {
        char path[1024];
        std::snprintf(path, sizeof(path), "%stexdb/%s/%s.%s.%s",
                      g_pszStorage, withName, withName, format, extension);
        FILE *file = std::fopen(path, "rb");
        if (!file) return false;
        std::fclose(file);
    }
    return true;
}

// Keep native DXT/PVR GPUs on their normal path. The fallback is only for
// devices that have neither extension and would otherwise select ETC.
static bool HorizonNeedsDxtFallback() {
    const char *extensions = reinterpret_cast<const char *>(glGetString(GL_EXTENSIONS));
    if (!extensions) return false;
    const bool hasDxt = std::strstr(extensions, "GL_EXT_texture_compression_dxt1")
            || std::strstr(extensions, "GL_EXT_texture_compression_s3tc")
            || std::strstr(extensions, "GL_AMD_compressed_ATC_texture");
    const bool hasPvr = std::strstr(extensions, "GL_IMG_texture_compression_pvrtc");
    return !hasDxt && !hasPvr;
}

// True when at least one core database (mobile/txd/gta3/gta_int) is present.
// Used by GetTexture(): with no database loaded at all, libGTASA crashes
// instead of returning null, so we must short-circuit before calling it.
static bool HorizonAnyCoreTexdbPresent() {
    static const char *kCore[] = {"mobile", "txd", "gta3", "gta_int", "samp"};
    for (const char *db : kCore) {
        if (HorizonTexdbPresent(db)) return true;
    }
    return false;
}

TextureDatabaseRuntime* TextureDatabaseRuntime::Load(const char *withName, bool fullyLoad, TextureDatabaseFormat forcedFormat)
{
    if (!HorizonTexdbPresent(withName)) {
        FLog("Horizon RP: texdb '%s' missing on disk, skipping load (download game data in launcher)", withName ? withName : "(null)");
        return nullptr;
    }
    TextureDatabaseFormat loadFormat = forcedFormat;
    if (forcedFormat == TextureDatabaseFormat::DF_Default && HorizonNeedsDxtFallback()
            && !HorizonTexdbVariantPresent(withName, "etc")
            && HorizonTexdbVariantPresent(withName, "dxt")) {
        loadFormat = TextureDatabaseFormat::DF_DXT;
        FLog("Horizon RP: ETC cache missing for '%s'; loading verified DXT cache instead", withName);
    }
    return CHook::CallFunction<TextureDatabaseRuntime*>(g_libGTASA + (VER_x32 ? 0x001EA864 + 1 : 0x28771C), withName, fullyLoad, loadFormat);
}

void TextureDatabaseRuntime::Register(TextureDatabaseRuntime *toRegister) {
    CHook::CallFunction<void>(g_libGTASA + (VER_x32 ? 0x1E9B48 + 1 : 0x2865D8), toRegister);
//    if (std::find(registered.dataPtr, registered.dataPtr + registered.numEntries, toRegister) != registered.dataPtr + registered.numEntries) {
//        return; // ��� ���������������, �������
//    }
//
//    if (registered.numAlloced < registered.numEntries + 1) {
//        size_t newAlloc = ((3 * (registered.numEntries + 1)) >> 1) + 3;
//        TextureDatabaseRuntime** newData = static_cast<TextureDatabaseRuntime**>(malloc(sizeof(TextureDatabaseRuntime*) * newAlloc));
//
//        if (registered.dataPtr) {
//            std::memcpy(newData, registered.dataPtr, sizeof(TextureDatabaseRuntime*) * registered.numEntries);
//            free(registered.dataPtr);
//        }
//
//        registered.dataPtr = newData;
//        registered.numAlloced = newAlloc;
//    }
//
//    registered.dataPtr[registered.numEntries++] = toRegister;
}

void TextureDatabaseRuntime::Unregister(TextureDatabaseRuntime *toUnregister) {
    CHook::CallFunction<void>(g_libGTASA + (VER_x32 ? 0x1E9C00 + 1 : 0x2866A4), toUnregister);
}

RwTexture* TextureDatabaseRuntime::GetTexture(const char *name) {
    if (!name || !HorizonAnyCoreTexdbPresent()) {
        return nullptr;
    }
    return ((RwTexture*(*)(const char*))(g_libGTASA + (VER_x32 ? 0x001E9C64 + 1 : 0x286718)))(name);
}

void TextureDatabaseRuntime::UpdateStreaming(float deltaTime, bool flush) {
    CHook::CallFunction<void>(g_libGTASA + (VER_x32 ? 0x1E9518 + 1 : 0x285DBC), deltaTime, flush);
}

TextureDatabaseRuntime* TextureDatabaseRuntime::GetDatabase(const char *dbName) {
    return CHook::CallFunction<TextureDatabaseRuntime*>(g_libGTASA + (VER_x32 ? 0x1EAC0C + 1 : 0x287AF4), dbName);
//    for (unsigned int i = 0; i < TextureDatabaseRuntime::loaded.numEntries; ++i) {
//        TextureDatabaseRuntime *currentDatabase = TextureDatabaseRuntime::loaded.dataPtr[i];
//        if (strcmp(currentDatabase->name, dbName) == 0) {
//            return currentDatabase;
//        }
//    }
//
//    return nullptr;
}

void TextureDatabaseRuntime::InjectHooks() {
//    CHook::Write(g_libGTASA + (VER_x32 ? 0x675FCC : 0x84A020), &detailTextures);
//    CHook::Write(g_libGTASA + (VER_x32 ? 0x676720 : 0x84AEB0), &storedTexels);
//    CHook::Write(g_libGTASA + (VER_x32 ? 0x679768 : 0x850EE8), &loaded);
//    CHook::Write(g_libGTASA + (VER_x32 ? 0x679E70 : 0x851CF8), &registered);
}

RwBool TextureAnnihilate(RwTexture *texture) {
    return CHook::CallFunction<RwBool>(g_libGTASA + (VER_x32 ? 0x1DB33C + 1 : 0x273A1C), texture);
}
