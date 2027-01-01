package com.radarprodriver.app;

import android.accessibilityservice.AccessibilityService;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import java.text.NumberFormat;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reads visible offer text locally. It never taps, accepts, rejects or uploads offer data.
 */
public class RadarOfferAccessibilityService extends AccessibilityService {
  private static final String CHANNEL = "radar_offer_analysis";
  private long lastNoticeAt = 0L;
  private String lastText = "";

  @Override public void onServiceConnected() {
    super.onServiceConnected();
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationChannel channel = new NotificationChannel(CHANNEL, "Análise de ofertas", NotificationManager.IMPORTANCE_DEFAULT);
      channel.setDescription("Avisos locais quando uma oferta compatível é detectada.");
      getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }
  }

  @Override public void onAccessibilityEvent(AccessibilityEvent event) {
    if (event == null || event.getPackageName() == null) return;
    String pkg = event.getPackageName().toString().toLowerCase(Locale.ROOT);
    if (!(pkg.contains("uber") || pkg.contains("99") || pkg.contains("ifood"))) return;
    AccessibilityNodeInfo root = getRootInActiveWindow();
    if (root == null) return;
    StringBuilder buffer = new StringBuilder();
    collectText(root, buffer, 0);
    String screen = buffer.toString().replaceAll("\\s+", " ").trim();
    if (screen.length() < 8 || screen.equals(lastText) || !screen.contains("R$")) return;
    lastText = screen;
    long now = System.currentTimeMillis();
    if (now - lastNoticeAt < 6000) return;
    lastNoticeAt = now;
    analyzeAndNotify(screen, pkg);
  }

  private void collectText(AccessibilityNodeInfo node, StringBuilder out, int depth) {
    if (node == null || depth > 22 || out.length() > 9000) return;
    CharSequence text = node.getText();
    if (text != null && text.length() > 0) out.append(text).append(' ');
    CharSequence desc = node.getContentDescription();
    if (desc != null && desc.length() > 0) out.append(desc).append(' ');
    for (int i = 0; i < node.getChildCount(); i++) collectText(node.getChild(i), out, depth + 1);
  }

  private void analyzeAndNotify(String screen, String pkg) {
    Matcher money = Pattern.compile("R\\$\\s*([0-9.]+(?:,[0-9]{2})?)", Pattern.CASE_INSENSITIVE).matcher(screen);
    if (!money.find()) return;
    double value = parseBrazilian(money.group(1));
    Matcher kmMatcher = Pattern.compile("([0-9]+(?:[,.][0-9]+)?)\\s*km", Pattern.CASE_INSENSITIVE).matcher(screen);
    double km = 0;
    int kmCount = 0;
    while (kmMatcher.find() && kmCount < 3) { km += Double.parseDouble(kmMatcher.group(1).replace(',', '.')); kmCount++; }
    Matcher minMatcher = Pattern.compile("([0-9]{1,3})\\s*(?:min|minuto)", Pattern.CASE_INSENSITIVE).matcher(screen);
    int minutes = minMatcher.find() ? Integer.parseInt(minMatcher.group(1)) : 0;
    String app = pkg.contains("uber") ? "Uber" : pkg.contains("ifood") ? "iFood" : "99";
    String detail;
    if (km > 0) {
      double perKm = value / km;
      String perHour = minutes > 0 ? String.format(Locale.forLanguageTag("pt-BR"), " • R$ %.2f/h", value * 60.0 / minutes) : "";
      detail = String.format(Locale.forLanguageTag("pt-BR"), "%s • R$ %.2f • %.1f km • R$ %.2f/km%s", app, value, km, perKm, perHour);
    } else {
      detail = String.format(Locale.forLanguageTag("pt-BR"), "%s • Oferta de R$ %.2f. Distância não identificada; confira no analisador.", app, value);
    }
    Notification.Builder builder = Build.VERSION.SDK_INT >= 26
      ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
    builder.setSmallIcon(android.R.drawable.ic_dialog_info)
      .setContentTitle("Radar Pro Driver • oferta detectada")
      .setContentText(detail)
      .setStyle(new Notification.BigTextStyle().bigText(detail + "\\nConfira os dados antes de aceitar."))
      .setAutoCancel(true);
    getSystemService(NotificationManager.class).notify(4107, builder.build());
  }

  private double parseBrazilian(String raw) {
    try { return Double.parseDouble(raw.replace(".", "").replace(",", ".")); }
    catch (Exception ignored) { return 0; }
  }

  @Override public void onInterrupt() {}
};
