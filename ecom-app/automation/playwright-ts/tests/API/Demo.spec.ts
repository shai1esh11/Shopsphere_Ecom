import {test, expect, request as playwrightRequest } from '@playwright/test';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

test("Api Testing", async () => {

  // const apiContext= await request.newContext({ baseURL: API_URL, });
    const apiContext = await playwrightRequest.newContext({ baseURL: API_URL
  });
    
    let email : string='customer@shopsphere.test';
    let password :string = "Password123!";
    const res= await apiContext.post('/auth/login', {data:  {email, password }});

    expect(res.status()).toBe(200);
    console.log(res.statusText);
    console.log(await res.json());

    const accessToken= (await res.json()).accessToken;
    

})