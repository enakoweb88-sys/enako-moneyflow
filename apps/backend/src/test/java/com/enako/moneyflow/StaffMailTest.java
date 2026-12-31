package com.enako.moneyflow;

import com.enako.moneyflow.modules.notification.application.ResendEmailService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class StaffMailTest {
    @Test
    void invitationAndFailureStatus() {
        RestTemplate http = new RestTemplate();
        var server = MockRestServiceServer.bindTo(http).build();
        var builder = org.mockito.Mockito.mock(RestTemplateBuilder.class,org.mockito.Answers.RETURNS_SELF);
        org.mockito.Mockito.when(builder.build()).thenReturn(http);
        var mail = new ResendEmailService("test","staff@example.org","",builder);
        var id = UUID.randomUUID();
        server.expect(requestTo("https://api.resend.com/emails"))
            .andExpect(jsonPath("$.html").value(org.hamcrest.Matchers.containsString("/#invite="+id)))
            .andExpect(jsonPath("$.html").value(org.hamcrest.Matchers.containsString("&lt;b&gt;")))
            .andRespond(withSuccess());
        server.expect(requestTo("https://api.resend.com/emails")).andRespond(withStatus(HttpStatus.UNAUTHORIZED));
        assertEquals("ACCEPTED",mail.staffMail("new@example.org","Join","<b>",id));
        assertEquals("FAILED",mail.staffMail("new@example.org","Role","Access changed",null));
        assertEquals("UNCONFIGURED",new ResendEmailService("","","",builder).staffMail("a","b","c",null));
        server.verify();
    }
}
