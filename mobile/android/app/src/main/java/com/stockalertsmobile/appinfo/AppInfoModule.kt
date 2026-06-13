package com.stockalertsmobile.appinfo

import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.stockalertsmobile.BuildConfig

/**
 * Native Module propio (Kotlin) que expone información del dispositivo a JS.
 * Demuestra integración con código nativo (requisito del JD:
 * "Native models and Native UI components").
 *
 * Uso en JS:  NativeModules.AppInfo.getDeviceInfo()
 */
class AppInfoModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "AppInfo"

  @ReactMethod
  fun getDeviceInfo(promise: Promise) {
    try {
      val info =
          Arguments.createMap().apply {
            putString("brand", Build.BRAND)
            putString("model", Build.MODEL)
            putString("systemVersion", Build.VERSION.RELEASE)
            putString("appVersion", BuildConfig.VERSION_NAME)
          }
      promise.resolve(info)
    } catch (e: Exception) {
      promise.reject("APP_INFO_ERROR", e)
    }
  }
}
