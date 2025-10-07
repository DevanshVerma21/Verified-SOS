/**
 * SMS Service using Twilio (Free Trial)
 * Alternative free services: Textbelt, SNS, Nexmo
 * 
 * For production: Sign up at https://www.twilio.com/try-twilio
 * Free trial gives you $15 credit (enough for ~450 SMS)
 */

export interface SMSConfig {
  accountSid: string;
  authToken: string;
  fromNumber: string;
}

export interface SMSMessage {
  to: string;
  message: string;
  alertType: string;
  location: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

// SMS Templates for different alert types
const SMS_TEMPLATES = {
  medical: (location: string, urgency: string) => 
    `🚨 MEDICAL EMERGENCY - ${urgency.toUpperCase()}\nLocation: ${location}\nRespond immediately via Verified SOS app`,
  
  safety: (location: string, urgency: string) => 
    `⚠️ SAFETY ALERT - ${urgency.toUpperCase()}\nLocation: ${location}\nCheck Verified SOS app for details`,
  
  disaster: (location: string, urgency: string) => 
    `🌪️ DISASTER ALERT - ${urgency.toUpperCase()}\nLocation: ${location}\nImmediate assistance needed`,
  
  fire: (location: string, urgency: string) => 
    `🔥 FIRE EMERGENCY - ${urgency.toUpperCase()}\nLocation: ${location}\nUrgent response required`,
  
  other: (location: string, urgency: string) => 
    `🆘 EMERGENCY ALERT - ${urgency.toUpperCase()}\nLocation: ${location}\nCheck app immediately`,
};

/**
 * Send SMS using Twilio (requires API key setup)
 */
export const sendSMSViaTwilio = async (message: SMSMessage): Promise<boolean> => {
  const accountSid = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
  const authToken = import.meta.env.VITE_TWILIO_AUTH_TOKEN;
  const fromNumber = import.meta.env.VITE_TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    console.warn('Twilio credentials not configured. SMS will be simulated.');
    return simulateSMS(message);
  }

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: message.to,
          From: fromNumber,
          Body: message.message,
        }),
      }
    );

    if (response.ok) {
      console.log('✅ SMS sent successfully via Twilio');
      return true;
    } else {
      console.error('❌ Twilio SMS failed:', await response.text());
      return simulateSMS(message);
    }
  } catch (error) {
    console.error('❌ SMS sending error:', error);
    return simulateSMS(message);
  }
};

/**
 * Send SMS using Textbelt (FREE - 1 SMS per day per IP)
 * Best for testing/demo purposes
 */
export const sendSMSViaTextbelt = async (message: SMSMessage): Promise<boolean> => {
  try {
    const response = await fetch('https://textbelt.com/text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone: message.to,
        message: message.message,
        key: 'textbelt', // Free tier key (1 SMS/day)
      }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ SMS sent successfully via Textbelt');
      return true;
    } else {
      console.warn('⚠️ Textbelt limit reached, simulating SMS');
      return simulateSMS(message);
    }
  } catch (error) {
    console.error('❌ Textbelt SMS error:', error);
    return simulateSMS(message);
  }
};

/**
 * Simulate SMS sending (for demo/development)
 */
const simulateSMS = (message: SMSMessage): boolean => {
  console.log('📱 SMS SIMULATION MODE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📞 TO: ${message.to}`);
  console.log(`📝 MESSAGE:\n${message.message}`);
  console.log(`🚨 TYPE: ${message.alertType}`);
  console.log(`⚡ URGENCY: ${message.urgency}`);
  console.log(`📍 LOCATION: ${message.location}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  // Store in localStorage for demo tracking
  const smsLog = JSON.parse(localStorage.getItem('sms_log') || '[]');
  smsLog.push({
    ...message,
    timestamp: new Date().toISOString(),
    status: 'simulated',
  });
  localStorage.setItem('sms_log', JSON.stringify(smsLog));
  
  return true;
};

/**
 * Send alert to nearby responders via SMS
 */
export const sendAlertToResponders = async (
  alert: {
    type: string;
    location: { lat: number; lng: number };
    address: string;
    urgency: 'low' | 'medium' | 'high' | 'critical';
  },
  responders: Array<{ phone: string; name: string; role: string }>
): Promise<void> => {
  const template = SMS_TEMPLATES[alert.type as keyof typeof SMS_TEMPLATES] || SMS_TEMPLATES.other;
  const message = template(alert.address, alert.urgency);

  console.log(`📤 Sending SMS to ${responders.length} responders...`);

  const smsPromises = responders.map(async (responder) => {
    const smsMessage: SMSMessage = {
      to: responder.phone,
      message: `${message}\n\n🔗 Respond: verifiedsos.app/alert/${Date.now()}`,
      alertType: alert.type,
      location: alert.address,
      urgency: alert.urgency,
    };

    // Try Textbelt first (free), fallback to Twilio, then simulate
    try {
      return await sendSMSViaTextbelt(smsMessage);
    } catch (error) {
      console.log('Textbelt failed, trying Twilio...');
      try {
        return await sendSMSViaTwilio(smsMessage);
      } catch (twilioError) {
        console.log('Twilio failed, simulating SMS...');
        return simulateSMS(smsMessage);
      }
    }
  });

  await Promise.all(smsPromises);
  console.log('✅ All SMS notifications sent/simulated');
};

/**
 * Get SMS sending statistics
 */
export const getSMSStats = (): {
  total: number;
  today: number;
  byType: Record<string, number>;
} => {
  const smsLog = JSON.parse(localStorage.getItem('sms_log') || '[]');
  const today = new Date().toDateString();
  
  const todayCount = smsLog.filter(
    (log: any) => new Date(log.timestamp).toDateString() === today
  ).length;

  const byType = smsLog.reduce((acc: any, log: any) => {
    acc[log.alertType] = (acc[log.alertType] || 0) + 1;
    return acc;
  }, {});

  return {
    total: smsLog.length,
    today: todayCount,
    byType,
  };
};

/**
 * Clear SMS logs (for testing)
 */
export const clearSMSLogs = (): void => {
  localStorage.removeItem('sms_log');
  console.log('🗑️ SMS logs cleared');
};
