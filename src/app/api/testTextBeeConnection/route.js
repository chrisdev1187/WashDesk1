import { NextResponse } from "next/server";
import axios from 'axios';

const TEXTBEE_BASE_URL = 'https://api.textbee.dev';

export async function POST(request) {
  try {
    const { apiKey, deviceId } = await request.json();

    if (!apiKey || !deviceId) {
      return NextResponse.json(
        { success: false, error: "API Key and Device ID are required" },
        { status: 400 }
      );
    }

    console.log('Testing TextBee connection with:', {
      deviceId: deviceId,
      apiKeyLength: apiKey ? apiKey.length : 0,
      apiKeyPrefix: apiKey ? apiKey.substring(0, 10) + '...' : 'empty'
    });

    // Try different authentication methods
    const authMethods = [
      { name: 'x-api-key', header: 'x-api-key', value: apiKey },
      { name: 'Authorization Bearer', header: 'Authorization', value: `Bearer ${apiKey}` },
      { name: 'Authorization Basic', header: 'Authorization', value: `Basic ${Buffer.from(apiKey + ':').toString('base64')}` },
      { name: 'api-key', header: 'api-key', value: apiKey }
    ];

    for (const authMethod of authMethods) {
      try {
        console.log(`Trying authentication method: ${authMethod.name}`);
        
        // First try to get device status
        const response = await axios.get(
          `${TEXTBEE_BASE_URL}/api/v1/gateway/devices/${deviceId}`, 
          {
            headers: {
              [authMethod.header]: authMethod.value,
              'Content-Type': 'application/json',
            },
            timeout: 10000, // 10 second timeout
          }
        );

        if (response.status === 200) {
          console.log(`Success with ${authMethod.name}!`);
          return NextResponse.json({
            success: true,
            message: `TextBee connection test successful using ${authMethod.name}! Device is ready to send SMS.`,
            deviceInfo: response.data,
            authMethod: authMethod.name
          });
        }
      } catch (deviceError) {
        console.log(`Device status check failed with ${authMethod.name}:`, deviceError.response?.status, deviceError.response?.data);
        
        // If device status fails, try a test SMS
        try {
          console.log(`Trying test SMS with ${authMethod.name}...`);
          
          const testSmsData = {
            recipients: ["+27123456789"], // Dummy number for testing
            message: "Test connection from WasDesk - " + new Date().toISOString()
          };

          const smsResponse = await axios.post(
            `${TEXTBEE_BASE_URL}/api/v1/gateway/devices/${deviceId}/send-sms`, 
            testSmsData, 
            {
              headers: {
                [authMethod.header]: authMethod.value,
                'Content-Type': 'application/json',
              },
              timeout: 10000,
            }
          );

          if (smsResponse.status === 200 || smsResponse.status === 201) {
            console.log(`SMS test successful with ${authMethod.name}!`);
            return NextResponse.json({
              success: true,
              message: `TextBee connection test successful using ${authMethod.name}! Device is ready to send SMS.`,
              response: smsResponse.data,
              authMethod: authMethod.name
            });
          }
        } catch (smsError) {
          console.log(`SMS test failed with ${authMethod.name}:`, smsError.response?.status, smsError.response?.data);
        }
      }
    }

    // If all methods fail, try the legacy API endpoint
    try {
      console.log('Trying legacy API endpoint...');
      
      const legacyResponse = await axios.post(
        `${TEXTBEE_BASE_URL}/api/send-sms`,
        {
          device_id: deviceId,
          phone_number: "+27123456789",
          message: "Test connection from WasDesk - " + new Date().toISOString()
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      if (legacyResponse.status === 200) {
        return NextResponse.json({
          success: true,
          message: "TextBee connection test successful using legacy API! Device is ready to send SMS.",
          response: legacyResponse.data,
          authMethod: 'legacy'
        });
      }
    } catch (legacyError) {
      console.log('Legacy API test failed:', legacyError.response?.status, legacyError.response?.data);
    }

    // All methods failed
    return NextResponse.json(
      { 
        success: false, 
        error: "All authentication methods failed. Please check your API key and Device ID.",
        debug: {
          apiKeyLength: apiKey.length,
          deviceId: deviceId,
          triedMethods: authMethods.map(m => m.name)
        }
      },
      { status: 401 }
    );

  } catch (error) {
    console.error("TextBee connection test error:", error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Invalid API key. Please check your API key format and ensure it's correct.",
          debug: {
            status: error.response.status,
            data: error.response.data
          }
        },
        { status: 401 }
      );
    } else if (error.response?.status === 404) {
      return NextResponse.json(
        { success: false, error: "Device ID not found or device not connected. Please check your Device ID." },
        { status: 404 }
      );
    } else if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || "Bad request";
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      );
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: `Connection test failed: ${error.message}`,
          debug: {
            status: error.response?.status,
            data: error.response?.data
          }
        },
        { status: 500 }
      );
    }
  }
} 