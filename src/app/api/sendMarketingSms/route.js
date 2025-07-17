import { NextResponse } from "next/server";
import axios from 'axios';
import { query } from '@/lib/db';
// import TextBee from 'textbee-sdk'; // Removed as per original implementation

const TEXTBEE_BASE_URL = 'https://api.textbee.dev';

export async function POST(request) {
  try {
    const { phoneNumbers, message, apiKey, deviceId } = await request.json();

    if (!phoneNumbers || !Array.isArray(phoneNumbers) || phoneNumbers.length === 0) {
      return NextResponse.json(
        { success: false, error: "Phone numbers array is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!message || message.trim() === '') {
      return NextResponse.json(
        { success: false, error: "Message is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!apiKey || !deviceId) {
      return NextResponse.json(
        { success: false, error: "API Key and Device ID are required" },
        { status: 400 }
      );
    }

    console.log('Sending SMS with:', {
      phoneCount: phoneNumbers.length,
      messageLength: message.length,
      deviceId: deviceId,
      apiKeyLength: apiKey ? apiKey.length : 0
    });

    // Format phone numbers to ensure they start with +27
    const formattedNumbers = phoneNumbers.map(phone => {
      let formatted = phone.replace(/\s+/g, ''); // Remove spaces
      
      // If it starts with 0, replace with +27
      if (formatted.startsWith('0')) {
        formatted = '+27' + formatted.substring(1);
      }
      // If it doesn't start with +, add +27
      else if (!formatted.startsWith('+')) {
        formatted = '+27' + formatted;
      }
      
      return formatted;
    });

    console.log('Formatted phone numbers:', formattedNumbers);

    // Try different authentication methods
    const authMethods = [
      { name: 'x-api-key', header: 'x-api-key', value: apiKey },
      { name: 'Authorization Bearer', header: 'Authorization', value: `Bearer ${apiKey}` },
      { name: 'Authorization Basic', header: 'Authorization', value: `Basic ${Buffer.from(apiKey + ':').toString('base64')}` },
      { name: 'api-key', header: 'api-key', value: apiKey }
    ];

    let lastError = null;

    for (const authMethod of authMethods) {
      try {
        console.log(`Trying SMS send with ${authMethod.name}...`);
        
        const smsData = {
          recipients: formattedNumbers,
          message: message
        };

        const response = await axios.post(
          `${TEXTBEE_BASE_URL}/api/v1/gateway/devices/${deviceId}/send-sms`, 
          smsData, 
          {
            headers: {
              [authMethod.header]: authMethod.value,
              'Content-Type': 'application/json',
            },
            timeout: 30000, // 30 second timeout for SMS sending
          }
        );

        if (response.status === 200 || response.status === 201) {
          console.log(`SMS sent successfully using ${authMethod.name}!`);
          return NextResponse.json({
            success: true,
            message: `SMS sent successfully to ${formattedNumbers.length} recipients using ${authMethod.name}!`,
            response: response.data,
            recipients: formattedNumbers,
            authMethod: authMethod.name
          });
        }
      } catch (error) {
        console.log(`SMS send failed with ${authMethod.name}:`, error.response?.status, error.response?.data);
        lastError = error;
        
        // If it's a 401, try the next method
        if (error.response?.status === 401) {
          continue;
        }
        
        // For other errors, return the specific error
        if (error.response?.status === 400) {
          const errorMessage = error.response?.data?.error || error.response?.data?.message || "Bad request";
          return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 400 }
          );
        }
        
        if (error.response?.status === 404) {
          return NextResponse.json(
            { success: false, error: "Device ID not found or device not connected. Please check your Device ID." },
            { status: 404 }
          );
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
          phone_number: formattedNumbers[0], // Legacy API might only support single number
          message: message
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      if (legacyResponse.status === 200) {
        return NextResponse.json({
          success: true,
          message: `SMS sent successfully using legacy API! (Note: Only sent to first number due to API limitation)`,
          response: legacyResponse.data,
          recipients: [formattedNumbers[0]],
          authMethod: 'legacy'
        });
      }
    } catch (legacyError) {
      console.log('Legacy API send failed:', legacyError.response?.status, legacyError.response?.data);
      lastError = legacyError;
    }

    // All methods failed
    if (lastError?.response?.status === 401) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Invalid API key. Please check your API key format and ensure it's correct.",
          debug: {
            status: lastError.response.status,
            data: lastError.response.data,
            triedMethods: authMethods.map(m => m.name)
          }
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to send SMS. Please check your device connection and API key.",
        debug: {
          lastError: lastError?.response?.data || lastError?.message,
          triedMethods: authMethods.map(m => m.name)
        }
      },
      { status: 500 }
    );

  } catch (error) {
    console.error("SMS sending error:", error.response?.data || error.message);
    
    return NextResponse.json(
      { 
        success: false, 
        error: `SMS sending failed: ${error.message}`,
        debug: {
          status: error.response?.status,
          data: error.response?.data
        }
      },
      { status: 500 }
    );
  }
}

// TextBee SMS sending function using correct API structure
async function sendSmsViaTextBee(phoneNumbers, message, apiKey, deviceId) {
  const results = [];
  
  for (const phoneNumber of phoneNumbers) {
    try {
      // Clean the phone number and ensure it has country code
      let cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
      
      // If number doesn't start with country code, assume South Africa (+27)
      if (!cleanNumber.startsWith('27') && cleanNumber.length === 9) {
        cleanNumber = '27' + cleanNumber;
      } else if (cleanNumber.startsWith('0') && cleanNumber.length === 10) {
        cleanNumber = '27' + cleanNumber.substring(1);
      }
      
      if (!cleanNumber || cleanNumber.length < 10) {
        results.push({
          phoneNumber,
          success: false,
          error: "Invalid phone number format"
        });
        continue;
      }

      // Format for TextBee API (add + prefix)
      const formattedNumber = '+' + cleanNumber;

      // Send SMS using TextBee API v1
      const smsData = {
        recipients: [formattedNumber],
        message: message
      };

      const response = await axios.post(
        `${TEXTBEE_BASE_URL}/api/v1/gateway/devices/${deviceId}/send-sms`, 
        smsData, 
        {
          headers: {
            'x-api-key': apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        results.push({
          phoneNumber,
          success: true,
          messageId: response.data?.id || response.data?.messageId || 'unknown'
        });
      } else {
        results.push({
          phoneNumber,
          success: false,
          error: "Unexpected response from TextBee API"
        });
      }
    } catch (error) {
      console.error(`Error sending SMS to ${phoneNumber}:`, error.response?.data || error.message);
      
      let errorMessage = "Failed to send SMS";
      if (error.response?.status === 401) {
        errorMessage = "Invalid API key";
      } else if (error.response?.status === 404) {
        errorMessage = "Device ID not found or device not connected";
      } else if (error.response?.status === 400) {
        errorMessage = error.response?.data?.error || error.response?.data?.message || "Bad request";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      results.push({
        phoneNumber,
        success: false,
        error: errorMessage
      });
    }
  }

  return results;
} 