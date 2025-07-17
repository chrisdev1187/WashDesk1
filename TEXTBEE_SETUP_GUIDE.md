# TextBee SMS Integration Setup Guide

## Overview
TextBee is an open-source SMS gateway that allows you to send SMS messages through a physical device. This guide will help you set up TextBee integration with your WasDesk application.

## Prerequisites
1. A TextBee device (physical hardware)
2. TextBee device connected to your network
3. API key from your TextBee device
4. Device ID from your TextBee device

## Setup Steps

### 1. Get Your API Key and Device ID
1. Access your TextBee device's web interface (usually at `http://your-device-ip`)
2. Go to the API settings or configuration section
3. Note down your:
   - **API Key** (usually a long string of characters)
   - **Device ID** (usually a UUID or similar identifier)

### 2. Configure in WasDesk
1. Go to your WasDesk application
2. Navigate to Settings → Marketing Settings
3. Enter your TextBee API Key and Device ID
4. Save the configuration

### 3. Test the Connection
1. Use the "Test Connection" button in the marketing settings
2. The system will automatically try multiple authentication methods
3. Check the console logs for detailed debugging information

## API Key Troubleshooting

### Common API Key Issues

#### 1. "Invalid API key" Error
**Possible causes:**
- API key format is incorrect
- API key has expired or been regenerated
- Device is not connected to the network

**Solutions:**
1. **Check API key format**: Your API key should be a long string (usually 32+ characters)
2. **Regenerate API key**: If unsure, regenerate the API key in your TextBee device
3. **Verify device connection**: Ensure your TextBee device is powered on and connected to the network
4. **Check device IP**: Verify the device IP address is correct and accessible

#### 2. "Device ID not found" Error
**Possible causes:**
- Device ID is incorrect
- Device is not connected
- Device is not registered with TextBee servers

**Solutions:**
1. **Verify Device ID**: Double-check the device ID in your TextBee device settings
2. **Check device status**: Ensure the device shows as "connected" in the TextBee interface
3. **Restart device**: Try power cycling your TextBee device

#### 3. "Unauthorized" Error
**Possible causes:**
- Wrong authentication method
- API key format issues
- Device permissions

**Solutions:**
1. **Try different auth methods**: The system automatically tries multiple authentication methods
2. **Check API key format**: Ensure no extra spaces or characters
3. **Verify device permissions**: Check if the device allows API access

### Authentication Methods Tested

The system automatically tries these authentication methods in order:

1. **x-api-key header**: `x-api-key: your-api-key`
2. **Authorization Bearer**: `Authorization: Bearer your-api-key`
3. **Authorization Basic**: `Authorization: Basic base64-encoded-key`
4. **api-key header**: `api-key: your-api-key`
5. **Legacy API**: Falls back to older API endpoint if available

### Debugging Steps

#### 1. Check Console Logs
Look for these log messages in your browser's developer console:
```
Testing TextBee connection with: { deviceId: "...", apiKeyLength: 32, apiKeyPrefix: "abc123..." }
Trying authentication method: x-api-key
Device status check failed with x-api-key: 401 { error: 'Unauthorized' }
Trying authentication method: Authorization Bearer
Success with Authorization Bearer!
```

#### 2. Verify API Key Format
- API key should be a continuous string without spaces
- Usually 32-64 characters long
- May contain letters, numbers, and special characters
- Should not include quotes or extra formatting

#### 3. Test Device Connectivity
1. Try accessing your device's web interface directly
2. Check if the device shows as "online" in the TextBee dashboard
3. Verify the device can send test SMS messages through the web interface

### Alternative SMS Providers

If TextBee continues to have issues, consider these alternatives:

#### 1. Twilio
- **Pros**: Reliable, well-documented, global coverage
- **Cons**: Paid service, requires credit card
- **Setup**: Sign up at twilio.com, get API credentials

#### 2. Vonage (formerly Nexmo)
- **Pros**: Good pricing, reliable delivery
- **Cons**: Requires business verification
- **Setup**: Sign up at vonage.com

#### 3. AWS SNS
- **Pros**: Part of AWS ecosystem, good pricing
- **Cons**: Requires AWS account
- **Setup**: Configure through AWS Console

#### 4. Local SMS Gateway
- **Pros**: No monthly costs, full control
- **Cons**: Requires hardware setup
- **Setup**: Use GSM modem or USB dongle

## Configuration Files

### Environment Variables
Add these to your `.env.local` file:
```env
TEXTBEE_API_KEY=your-api-key-here
TEXTBEE_DEVICE_ID=your-device-id-here
TEXTBEE_BASE_URL=https://api.textbee.dev
```

### Database Configuration
The system stores TextBee configuration in the `company_settings` table:
```sql
UPDATE company_settings 
SET api_key = 'your-api-key', device_id = 'your-device-id' 
WHERE id = 1;
```

## Testing

### Test Connection
1. Go to Settings → Marketing Settings
2. Click "Test Connection"
3. Check the response message
4. Review console logs for detailed information

### Test SMS Sending
1. Go to Marketing page
2. Select customers with marketing consent
3. Compose a test message
4. Send and verify delivery

## Support

### TextBee Documentation
- [TextBee GitHub Repository](https://github.com/vernu/textbee)
- [TextBee API Documentation](https://docs.textbee.dev)
- [TextBee Community](https://github.com/vernu/textbee/discussions)

### Common Error Codes
- **401 Unauthorized**: Invalid API key or authentication method
- **404 Not Found**: Device ID not found or device not connected
- **400 Bad Request**: Invalid request format or missing parameters
- **500 Internal Server Error**: TextBee server error or network issue

### Getting Help
1. Check the console logs for detailed error information
2. Verify your API key and device ID are correct
3. Test device connectivity directly
4. Try regenerating your API key
5. Contact TextBee support if issues persist

## Migration from Other SMS Providers

If you're migrating from another SMS provider:

1. **Export contacts**: Export your customer phone numbers
2. **Test with small batches**: Start with test messages to a few numbers
3. **Verify delivery**: Check that messages are being delivered
4. **Monitor costs**: TextBee is free but requires hardware
5. **Update integrations**: Update any other systems using SMS

## Best Practices

1. **Regular testing**: Test your SMS connection weekly
2. **Backup configuration**: Keep a backup of your API key and device ID
3. **Monitor device status**: Check device connectivity regularly
4. **Rate limiting**: Don't send too many messages too quickly
5. **Error handling**: Always handle SMS sending errors gracefully
6. **Logging**: Keep logs of SMS sending attempts for debugging

## 🚀 **Setup Instructions**

### **Step 1: Get TextBee Account**
1. Go to [textbee.dev](https://textbee.dev) and sign up
2. Download the Android app from [textbee.dev/download](https://textbee.dev/download)
3. Install the app on your Android phone

### **Step 2: Configure Your Device**
1. Open the TextBee app on your Android phone
2. Grant SMS permissions when prompted
3. Go to [dashboard.textbee.dev](https://dashboard.textbee.dev)
4. Click "Register Device" or "Generate API Key"
5. Scan the QR code with your phone or enter the API key manually
6. **Note down your Device ID** - this is crucial!

### **Step 3: Configure WasDesk**
1. Go to your WasDesk marketing page: `/marketing-page`
2. Click "TextBee Settings"
3. Enter your:
   - **API Key** (from TextBee dashboard)
   - **Device ID** (from TextBee dashboard)
4. Click "Save Configuration"
5. Click "Test Connection"

## 🔧 **API Endpoints Used**

### **Send SMS**
```javascript
POST https://api.textbee.dev/api/v1/gateway/devices/{DEVICE_ID}/send-sms
Headers: {
  'x-api-key': 'YOUR_API_KEY',
  'Content-Type': 'application/json'
}
Body: {
  recipients: ['+27123456789'],
  message: 'Your message here'
}
```

### **Test Connection**
```javascript
GET https://api.textbee.dev/api/v1/gateway/devices/{DEVICE_ID}
Headers: {
  'x-api-key': 'YOUR_API_KEY'
}
```

## 📱 **Phone Number Format**

The system automatically formats phone numbers for South Africa:
- `0601607530` → `+27601607530`
- `601607530` → `+27601607530`
- `+27601607530` → `+27601607530` (unchanged)

## 🧪 **Testing the Integration**

### **1. Test Connection**
- Go to marketing page
- Click "TextBee Settings"
- Enter your API key and device ID
- Click "Test Connection"
- Should show: "TextBee connection test successful!"

### **2. Test SMS Sending**
- Select a customer with marketing consent
- Enter a test message
- Click "Send SMS to X Customer(s)"
- Check your phone for the SMS

## 🐛 **Troubleshooting**

### **Error: "Invalid API key"**
- ✅ Check your API key is correct
- ✅ Ensure you copied the full API key
- ✅ Verify the API key is active in TextBee dashboard

### **Error: "Device ID not found or device not connected"**
- ✅ Check your Device ID is correct
- ✅ Ensure your Android phone is connected to internet
- ✅ Verify the TextBee app is running on your phone
- ✅ Check the app shows "Connected" status

### **Error: "404 Not Found"**
- ✅ Verify you're using the correct Device ID
- ✅ Ensure your device is registered in TextBee dashboard
- ✅ Check the TextBee app is properly connected

### **SMS Not Sending**
- ✅ Check your phone has SMS credits
- ✅ Verify the TextBee app has SMS permissions
- ✅ Ensure your phone is connected to internet
- ✅ Check the app shows "Ready" status

## 🔄 **Alternative SMS Services**

If TextBee doesn't work for you, here are alternatives:

### **1. Twilio**
- Professional SMS service
- Pay-per-message pricing
- Easy API integration
- Global coverage

### **2. Africa's Talking**
- African-focused SMS service
- Good rates for African countries
- Reliable delivery

### **3. MessageBird**
- International SMS service
- Competitive pricing
- Good documentation

### **4. Vonage (formerly Nexmo)**
- Enterprise SMS service
- Advanced features
- Global coverage

## 📋 **Configuration Checklist**

- [ ] TextBee account created
- [ ] Android app installed and configured
- [ ] Device registered in dashboard
- [ ] API key copied correctly
- [ ] Device ID copied correctly
- [ ] Configuration saved in WasDesk
- [ ] Connection test successful
- [ ] Test SMS sent successfully

## 🆘 **Getting Help**

### **TextBee Support**
- Email: contact@textbee.dev
- Discord: Join their Discord server
- GitHub: [github.com/vernu/textbee](https://github.com/vernu/textbee)

### **WasDesk Support**
- Check the browser console for errors
- Verify all configuration steps completed
- Test with a simple message first

## 🎯 **Next Steps**

Once TextBee is working:
1. **Test with real customers** - Send a welcome message
2. **Set up marketing campaigns** - Create scheduled messages
3. **Monitor delivery rates** - Check SMS delivery status
4. **Scale up** - Add more devices for higher throughput

The integration is now ready to use with the correct TextBee API structure! 🚀 