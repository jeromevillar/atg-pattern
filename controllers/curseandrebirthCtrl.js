const axios = require('axios');
const db = require('../models');
const WebSocket = require('ws');
const Model = db.curseandrebirth;
const {delay, startPing, stopPing, sendInitial, inflateAndParse, sliceArrayBuffer, sendSpin, saveSpin, sendCloseSpin} = require("../utils/common");

let token = '982c438a41e543cfb00fedd83afd553c';
const gameCode = 'curseandrebirth';
const minChip = 1;
let userBalance = 0;
let spinRound = 0;
const spinReq = {
    "ratioIndex": 1,
    "ratioValue": 0.05,
    "stakeIndex": 0,


    "stakeValue": 1,
    "updateStake": true
};
let spinRes = {};
let closeSpinRes = {};

exports.loadPattern = async (req, res) => {
    let big = await Model.max('big');
    if (!big) {
        big = 0;
    }

    let ws = new WebSocket(`wss://socket.godeebxp.com/socket.io/?EIO=3&transport=websocket`, 
        'Chat-1.0',
        {
            headers: {
                'Accept-Encoding': 'gzip, deflate, br, zstd',
                'Accept-Language': 'en-US,en-GB;q=0.9,en;q=0.8,ko;q=0.7',
                'Cache-Control': 'no-cache',
                'Connection': 'Upgrade',
                'Cookie': '__cf_bm=t8qcGt9OeuqTygeM9fY7Ke8T7aBMuLn9U1m3pdqVdo0-1752718605-1.0.1.1-cH2B.j2mi_ZCa5wg9VJwQZw1vCCKTAILVcDpFLRBbWExDKaTLHRBM2RqadqjPEQpTkzf6sR.Fq3PTDOfp6XbVGAJqay8NIph9y_ZtLo1b6E',
                //'Host': 'fgahfdvi.cg7.co',
                'Origin': 'https://fgahfdvi.cg7.co',
                'Pragma': 'no-cache',
                //'Sec-WebSocket-Extensions': 'permessage-deflate; client_max_window_bits',
                //'Sec-WebSocket-Key': '6veMtyTXgZW1z7Y4Ja65bA==',
                'Sec-WebSocket-Protocol': 'Chat-1.0',
                //'Sec-WebSocket-Version': '13',
                //'Upgrade': 'websocket',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36'
              },
        }
    );

    // socket open
    ws.on('open', async () => {
        console.log('✅ Connected to WebSocket server');

        sendInitial(ws, spinRound++, token);
        await delay(2000);
        startPing(ws);
        // sendSpin(ws, spinRound, token);
        // spinRound++;
        // sendCloseSpin(ws, spinRound, token);
        // spinRound++;
    });

    // socket message
    ws.on('message', async (res) => {
        try {
            if (Buffer.isBuffer(res)) {
                var ui8Arr = new Uint8Array(res);
                var firstChar = ui8Arr[0x0];
                if (firstChar == 52 || firstChar == 51) {
                    return;
                } else if (firstChar == 4) {
                    var zipData = await sliceArrayBuffer(res, 0x1);
                    zipData = await inflateAndParse(zipData);
                    //console.log("========> extract zip:", zipData);
                    token = zipData.token;
                    switch (zipData.eventName) {
                        case "initial":
                            await sendSpin(ws, spinRound++, token);
                            break;
                        case "spin":
                            spinRes = zipData;
                            await sendCloseSpin(ws, spinRound++, token, spinRes.engine.spinId);
                            break;
                        case "closeSpin":
                            closeSpinRes = zipData;
                            let pattern = {
                                spinReq: spinReq,
                                spinRes: spinRes,
                                closeSpinRes: closeSpinRes
                            };
                            if (closeSpinRes.platform.player.balance.amount){
                                userBalance = closeSpinRes.platform.player.balance.amount;
                            } else{
                                userBalance -= minChip;
                            }
                            let win = 0;
                            if (closeSpinRes.win) {
                                win = closeSpinRes.win;
                            }
                            let isFree = false;
                            if (spinRes.engine.gameState[0].startFreeGame == true) {
                                isFree = true;
                            }
                            if (true) {
                                await saveSpin(Model, pattern, big, gameCode, minChip, win, isFree, userBalance);
                                big++;
                            }
                            //await delay(100);

                            if (big < 5000 || true) {
                                await sendSpin(ws, spinRound++, token);
                            }
                            break;
                    }
                } else {
                    console.log("========>", firstChar);
                    const utf8String = res.toString('utf-8');
                    console.log('Received UTF-8 string:', utf8String);
                }
            }
            //var data = await receiveMessage(res);
            
        } catch (err) {
            console.error("🔥 Error processing message:", err);
        }
    });

    // socket error
    ws.on('error', (err) => {
        console.error('⚠️ WebSocket error:', err);
    });

    // socket close
    ws.on('close', () => {
        console.log('❌ Connection closed');
        stopPing();
    });
}

