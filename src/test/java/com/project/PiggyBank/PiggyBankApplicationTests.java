package com.project.PiggyBank;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;

import com.project.PiggyBank.Repository.Repository;

@SpringBootTest
class PiggyBankApplicationTests {

	@Autowired
	private WebApplicationContext webApplicationContext;

	@Autowired
	private Repository userRepository;

	private MockMvc mockMvc;

	@BeforeEach
	void setUp() {
		mockMvc = MockMvcBuilders
				.webAppContextSetup(webApplicationContext)
				.apply(springSecurity())
				.build();
		userRepository.deleteAll();
	}

	@Test
	void contextLoads() {
	}

	@Test
	void authAndProfileLifecycleWorksEndToEnd() throws Exception {
		// 1. Register user
		String registerJson = """
				{
				  "name": "Hari Vignesh",
				  "email": "hari.vignesh@gmail.com",
				  "number": "+91 98765 43210",
				  "password": "password123"
				}
				""";
		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content(registerJson))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.name", is("Hari Vignesh")))
				.andExpect(jsonPath("$.email", is("hari.vignesh@gmail.com")))
				.andExpect(jsonPath("$.number", is("+91 98765 43210")));

		// 2. Unauthenticated profile call returns 401
		mockMvc.perform(get("/api/user/me"))
				.andExpect(status().isUnauthorized());

		// 3. Login returns JWT token
		String loginJson = """
				{
				  "email": "hari.vignesh@gmail.com",
				  "password": "password123"
				}
				""";
		MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content(loginJson))
				.andExpect(status().isOk())
				.andReturn();
		String token = loginResult.getResponse().getContentAsString();

		// 4. Fetch profile with Bearer token
		mockMvc.perform(get("/api/user/me")
				.header("Authorization", "Bearer " + token))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.id", notNullValue()))
				.andExpect(jsonPath("$.name", is("Hari Vignesh")))
				.andExpect(jsonPath("$.email", is("hari.vignesh@gmail.com")))
				.andExpect(jsonPath("$.number", is("+91 98765 43210")))
				.andExpect(jsonPath("$.createdAt", notNullValue()))
				.andExpect(jsonPath("$.active", is(true)));

		// 5. Update profile
		String updateJson = """
				{
				  "name": "Hari Vignesh K",
				  "number": "+91 98765 00001"
				}
				""";
		mockMvc.perform(put("/api/user/me")
				.header("Authorization", "Bearer " + token)
				.contentType(MediaType.APPLICATION_JSON)
				.content(updateJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name", is("Hari Vignesh K")))
				.andExpect(jsonPath("$.number", is("+91 98765 00001")));

		// 6. Change password
		String changePwJson = """
				{
				  "currentPassword": "password123",
				  "newPassword": "newpassword123",
				  "confirmPassword": "newpassword123"
				}
				""";
		mockMvc.perform(patch("/api/user/me/password")
				.header("Authorization", "Bearer " + token)
				.contentType(MediaType.APPLICATION_JSON)
				.content(changePwJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", containsString("Password changed successfully")));

		// 7. Login with new password works
		String newLoginJson = """
				{
				  "email": "hari.vignesh@gmail.com",
				  "password": "newpassword123"
				}
				""";
		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content(newLoginJson))
				.andExpect(status().isOk());

		// 8. Forgot + Reset password works
		MvcResult forgotResult = mockMvc.perform(post("/api/auth/forgot-password")
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"email\":\"hari.vignesh@gmail.com\"}"))
				.andExpect(status().isOk())
				.andReturn();
		String resetToken = forgotResult.getResponse().getContentAsString()
				.replace("Password reset token: ", "").trim();

		String resetJson = """
				{
				  "token": "%s",
				  "newPassword": "finalpassword123"
				}
				""".formatted(resetToken);
		mockMvc.perform(post("/api/auth/reset-password")
				.contentType(MediaType.APPLICATION_JSON)
				.content(resetJson))
				.andExpect(status().isOk());
	}
}
