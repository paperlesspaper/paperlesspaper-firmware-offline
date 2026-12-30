#pragma once
#include "types.h"
#include <Arduino.h>

#define COLOR_WHITE GxEPD_WHITE
#define COLOR_BLACK GxEPD_BLACK

#define BUSY_PIN 18
#define DC_PIN 19
#define EPD_CS_S 19
#define RST_PIN 1
#define CS_EPD_PIN 20

#ifdef EPD_TYPE_13INCH
#define FONT_MAIN u8g2_font_helvB24_tf // Font for main text
#define FONT_BIG u8g2_font_helvB18_tf  // Font for big text
#define FONT_NORMAL u8g2_font_helvB14_tf
#define FONT_SMALL u8g2_font_helvR12_tf
#define FONT_INFO u8g2_font_7x14_tf
#define FONT_VERSION u8g2_font_tom_thumb_4x6_tf
#else
#define FONT_MAIN u8g2_font_helvB24_tf // Font for main text
#define FONT_BIG u8g2_font_helvB14_tf  // Font for big text
#define FONT_NORMAL u8g2_font_helvB12_tf
#define FONT_SMALL u8g2_font_helvR08_tf
#define FONT_INFO u8g2_font_7x14_tf
#define FONT_VERSION u8g2_font_tom_thumb_4x6_tf
#endif

#include "Adafruit_GFX.h"
#include <GxEPD2_7C.h>
#include <SPI.h>
#include <U8g2_for_Adafruit_GFX.h>

#ifdef EPD_TYPE_13INCH
#define EPD_WIDTH 1600
#define EPD_HEIGHT 1200
#define SCREEN_OFFSET 200
using DisplayType = GxEPD2_7C<GxEPD2_1330c_EL133UF3, GxEPD2_1330c_EL133UF3::HEIGHT / 8>;
#else
#define EPD_WIDTH 800
#define EPD_HEIGHT 480
#define SCREEN_OFFSET 100
using DisplayType = GxEPD2_7C<GxEPD2_730c_GDEP073E01, GxEPD2_730c_GDEP073E01::HEIGHT / 4>;
#endif

// Raster of a stored image as setImageFromFS() reads it: 4 bit per pixel, row by row.
// The 13.3" panel is 1200 x 1600 (portrait), so its image rows are 1200 pixels wide.
#ifdef EPD_TYPE_13INCH
#define IMG_WIDTH 1200
#define IMG_HEIGHT 1600
#else
#define IMG_WIDTH 800
#define IMG_HEIGHT 480
#endif

extern DisplayType display;
extern U8G2_FOR_ADAFRUIT_GFX u8g2_for_adafruit_gfx;
extern bool epaperIsUpdating;

void setDisplayData(const char *clientId, int vddValue);
void initEpaperDisplay(SPIClass &spiBus);
bool isEpaperActive();
void deinitDisplay();
void displaySetRotation(int orientation);
void displaySetQuickRefresh(bool enable, int refreshTime = 0, int wipeTime = 0);
void displaySetOverlayOption(DisplayInfoKey key, bool value);
void displayTypeDetect();
void displayOverlays(DisplayType &display, DisplayInfo displayData, bool invertColors, bool fullcolor = false);
// Rows of a picture, top to bottom, IMG_WIDTH / 2 bytes each. 7.3": row by row, the picture is read
// several times. 13.3": once, several rows per call.
typedef bool (*ImageRowRewind)(void *context);
typedef bool (*ImageRowReader)(void *context, uint8_t *row, int len);
int setImageFromRows(ImageRowRewind rewind, ImageRowReader readRow, void *context, bool doRefresh = true); // doRefresh: 13.3" only
// notice: optional one-line text in a small box over the picture (the stored picture is not changed),
// noticeRotation: how the picture content is turned in the stored raster (0, 90, 180, 270 degrees clockwise)
int setImageFromFS(String fileName, bool doRefresh = true, const char *notice = nullptr, int noticeRotation = 0);
void displayNoiseTest(int16_t x = 0, int16_t y = 0, int16_t w = 0, int16_t h = 0, bool doQuickRefresh = false);
void displayWipe(bool quick);
void displaySetText(String info, bool isBlackboard, bool quickRefresh = true, String info2 = ""); // info2: second, smaller line
bool waitDisplayComplete(bool quick);
void displayTurnOn();
uint16_t getColor(uint8_t color);
