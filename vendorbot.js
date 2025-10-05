const express = require('express')
const axios = require('axios')

const WHATSAPP_ACCESS_TOKEN = ''
const WEBHOOK_VERIFY_TOKEN = ''

const registered_vendors = ['2349137926797']


const app = express()
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Whatsapp with Node.js and Webhooks')
})

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode']
  const challenge = req.query['hub.challenge']
  const token = req.query['hub.verify_token']

  if (mode && token === WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(challenge)
  } else {
    res.sendStatus(403)
  }
})

app.post('/webhook', async (req, res) => {
  const { entry } = req.body

  if (!entry || entry.length === 0) {
    return res.status(400).send('Invalid Request')
  }

  const changes = entry[0].changes

  if (!changes || changes.length === 0) {
    return res.status(400).send('Invalid Request')
  }

  const statuses = changes[0].value.statuses ? changes[0].value.statuses[0] : null
  const messages = changes[0].value.messages ? changes[0].value.messages[0] : null

  if (statuses) {
    // Handle message status
    console.log(`
      MESSAGE STATUS UPDATE:
      ID: ${statuses.id},
      STATUS: ${statuses.status}
    `)
  }

  if (messages) {
    // Handle received messages
    if (messages.type === 'text') {
        sendVendorOnboarding(messages.from)
        sendVendorRegularBot(messages.from)
        sendVendorOrderSummaryBot(messages.from)
        
    }

    // if (messages.type === 'interactive') {
    //   if (messages.interactive.type === 'button_reply') {
    //     const buttonId = messages.interactive.button_reply.id;
    //     const buttonTitle = messages.interactive.button_reply.title;

    //     if (buttonId === 'vendor_bot') {
    //       // Do something special for "Register as Vendor"
    //       sendReplyVendor(messages.from)
    //     } else if (buttonId === 'delevery_bot') {
    //       sendReplyDelivery(messages.from)
    //     }
    //   }
    // }
    
    console.log(JSON.stringify(messages, null, 2))
  }
  
  res.status(200).send('Webhook processed')
})



//onboarding for vendor/merchant when onboarding
async function sendVendorOnboarding(to) {
  await axios({
    url: 'https://graph.facebook.com/v22.0/796297026902243/messages',
    method: 'post',
    headers: {
      'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    data: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        header: {
          type: 'image',
          image: {
            link: 'https://ik.imagekit.io/ytipnete2/WhatsApp%20Image%202025-09-06%20at%2000.31.54_66852038.jpg?updatedAt=1757252628726'
          }
        },
        body: {
          text: 'Welcome to DownTown by Hiechat\nRegister as Vendor/Merchant'
        },
        footer: {
          text: 'Select any option'
        },
        action: {
          buttons: [
            {
              type: 'reply',
              reply: {
                id: 'register',
                title: 'Register Now'
              }
            }
          ]
        }
      }
    })
  })
}

// normal vendor bot
async function sendVendorRegularBot(to) {
  await axios({
    url: 'https://graph.facebook.com/v22.0/796297026902243/messages',
    method: 'post',
    headers: {
      'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    data: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        header: {
          type: 'image',
          image: {
            link: 'https://ik.imagekit.io/ytipnete2/WhatsApp%20Image%202025-09-06%20at%2000.31.54_0dccda67.jpg?updatedAt=1757252644964'
          }
        },
        body: {
          text: 'Good Day!'
        },
        footer: {
          text: 'Select any option'
        },
        action: {
          buttons: [
            {
              type: 'reply',
              reply: {
                id: 'open',
                title: 'Open Shop for today'
              }
            },
            {
              type: 'reply',
              reply: {
                id: 'close',
                title: 'Close Shop for today'
              }
            },
            {
              type: 'reply',
              reply: {
                id: 'add_menu',
                title: 'Add to your menu'
              }
            }
          ]
        }
      }
    })
  })
}

//order summary for an order below - create a json data
async function sendVendorOrderSummaryBot(to) {
  const order = {
    user: "Fortune Akano",
    hostel: "Silver 1",
    order: [
      { item: "Rice", price: 1500 },
      { item: "Chicken", price: 2000 },
      { item: "Salad", price: 800 }
    ],
    totalPrice: 4300
  };

  // Build summary text
  const orderText = `
Order Summary 🧾
👤 Name: ${order.user}
🏠 Hostel: ${order.hostel}

🍴 Food Ordered:
${order.order.map(f => `- ${f.item}: ₦${f.price}`).join("\n")}

💵 Total Paid: ₦${order.totalPrice}
  `;

  await axios({
    url: 'https://graph.facebook.com/v22.0/796297026902243/messages',
    method: 'post',
    headers: {
      'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    data: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        header: {
          type: 'text',
          text: 'Order Confirmation ✅'
        },
        body: {
          text: orderText
        },
        footer: {
          text: 'After 3 mins the order will be marked delayed'
        },
        action: {
          buttons: [
            {
              type: 'reply',
              reply: {
                id: 'ready',
                title: 'Order Ready'
              }
            },
          ]
        }
      }
    })
  });
}


//delivery onboarding bot
async function sendDeliveryOnboarding(to) {
  await axios({
    url: 'https://graph.facebook.com/v22.0/796297026902243/messages',
    method: 'post',
    headers: {
      'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    data: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        header: {
          type: 'image',
          image: {
            link: 'https://ik.imagekit.io/ytipnete2/WhatsApp%20Image%202025-09-06%20at%2000.31.54_95bd5dca.jpg?updatedAt=1757252644832'
          }
        },
        body: {
          text: 'Welcome to DownTown by Hiechat\nRegister as Delivery Agent'
        },
        footer: {
          text: 'Select any option'
        },
        action: {
          buttons: [
            {
              type: 'reply',
              reply: {
                id: 'register',
                title: 'Register Now'
              }
            }
          ]
        }
      }
    })
  })
}

// delivery open/close bot
async function sendDeliveryOpenCloseBot(to) {
  try {
    await axios({
      url: 'https://graph.facebook.com/v22.0/796297026902243/messages',
      method: 'post',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      data: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'interactive',
        interactive: {
          type: 'button',
          header: {
            type: 'text',
            text: 'Status'
          },
          body: {
            text: 'Please select your status for today:'
          },
          footer: {
            text: 'Update your daily availability.'
          },
          action: {
            buttons: [
              {
                type: 'reply',
                reply: {
                  id: 'open',
                  title: 'Open for Today'
                }
              },
              {
                type: 'reply',
                reply: {
                  id: 'close',
                  title: 'Close for Today'
                }
              }
            ]
          }
        }
      })
    });

    console.log(`✅ Sent open/close shop options to ${to}`);
  } catch (error) {
    console.error("❌ Failed to send open/close shop bot:", error.response?.data || error.message);
  }
}

// delivery order summary bot
async function sendDeliveryOrderSummaryBot(to) {
  const order = {
    user: "Fortune Akano",
    hostel: "Silver 1",
    order: [
      { item: "Rice", price: 1500 },
      { item: "Chicken", price: 2000 },
      { item: "Salad", price: 800 }
    ],
    totalPrice: 4300
  };

  // Build summary text
  const orderText = `
🚴‍♂️ *Delivery Alert!*
An order is ready for pickup.

👤 *Name:* ${order.user}
🏠 *Hostel:* ${order.hostel}

🍴 *Items Ordered:*
${order.order.map(f => `- ${f.item}: ₦${f.price}`).join("\n")}

💵 *Total Paid:* ₦${order.totalPrice}

Please proceed to the vendor for pickup.
  `;

  try {
    await axios({
      url: 'https://graph.facebook.com/v22.0/796297026902243/messages',
      method: 'post',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      data: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: {
          preview_url: false,
          body: orderText
        }
      })
    });

    console.log(`✅ Sent delivery order summary to ${to}`);
  } catch (error) {
    console.error("❌ Failed to send delivery order summary:", error.response?.data || error.message);
  }
}



app.listen(3000, () => {
  console.log('Server started on port 3000')
})