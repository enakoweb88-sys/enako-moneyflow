package com.enako.moneyflow.modules.notification.application;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

/** Sends operational email only when a server-side Resend key and sender are configured. */
@Service
public class ResendEmailService {
    private static final Logger log = LoggerFactory.getLogger(ResendEmailService.class);
    private final String apiKey;
    private final String from;
    private final String replyTo;
    private final RestTemplate http;

    public ResendEmailService(
        @Value("${app.email.resend.api-key:}") String apiKey,
        @Value("${app.email.resend.from:}") String from,
        @Value("${app.email.resend.reply-to:}") String replyTo,
        RestTemplateBuilder restTemplateBuilder
    ) {
        this.apiKey = apiKey;
        this.from = from;
        this.replyTo = replyTo;
        this.http = restTemplateBuilder.setConnectTimeout(java.time.Duration.ofSeconds(4))
            .setReadTimeout(java.time.Duration.ofSeconds(7)).build();
    }

    public void paymentActivationSubmitted(String recipient, String businessName) {
        if (apiKey.isBlank() || from.isBlank()) {
            log.info("Payment activation confirmation email skipped: Resend is not configured");
            return;
        }
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);
        Map<String, Object> body = Map.of(
            "from", from,
            "to", new String[] {recipient},
            "reply_to", replyTo.isBlank() ? from : replyTo,
            "subject", "We received your E-NAKO MoneyFlow payment activation request",
            "html", "<p>Hello,</p><p>We received the payment activation request for <strong>"
                + escape(businessName) + "</strong>.</p><p>Our team will review it before enabling any payment channels or credentials.</p>"
        );
        try {
            http.postForEntity("https://api.resend.com/emails", new HttpEntity<>(body, headers), Void.class);
        } catch (RestClientException exception) {
            // Email delivery must not undo a successfully recorded customer request.
            log.warn("Payment activation confirmation email could not be sent", exception);
        }
    }

    private static final String PORTAL = "https://enako-moneyflow-admin.vercel.app/";

    @jakarta.annotation.PostConstruct
    void reportConfiguration() {
        log.info("Staff mail configuration present: {}", configured());
    }

    private boolean configured() {
        return !apiKey.isBlank() && !from.isBlank();
    }

    public String staffMail(String recipient, String subject, String message, java.util.UUID invitation) {
        if (!configured()) return "UNCONFIGURED";
        String url = PORTAL + (invitation == null ? "" : "#invite=" + invitation);
        String label = invitation == null ? "Open staff portal" : "Accept invitation";
        String html = "<div style='background:#f7f4ef;padding:32px;font:16px Arial;color:#102a43'>"
            + "<div style='max-width:540px;margin:auto;background:white;padding:28px;border-radius:16px'>"
            + "<b style='color:#a9484e'>E-NAKO MoneyFlow</b><h2>" + escape(subject) + "</h2><p>"
            + escape(message) + "</p><p style='padding:16px 0'><a style='background:#102a43;color:white;"
            + "padding:14px;border-radius:10px' href='" + url + "'>" + label + "</a></p>"
            + "<small>Never share your password, authenticator code or invitation link. "
            + "If this was unexpected, contact your administrator.</small></div></div>";
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);
        Map<String,Object> payload = new java.util.HashMap<>(Map.of(
            "from", from, "to", new String[]{recipient}, "subject", subject,
            "html", html, "text", message + "\n\n" + label + " " + url));
        if (!replyTo.isBlank()) payload.put("reply_to",replyTo);
        try {
            var response = http.postForEntity("https://api.resend.com/emails",
                new HttpEntity<>(payload,headers),String.class);
            return response.getStatusCode().is2xxSuccessful() ? "ACCEPTED" : "FAILED";
        } catch (RestClientException error) {
            log.warn("Staff email submission failed ({})",error.getClass().getSimpleName());
            return "FAILED";
        }
    }

    private String escape(String value) {
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
}
