
exports.loadPattern = async (req, res) => {
    let resData = req.body;

    let big = await Model.max('big');
    if (!big) {
        big = 0;
    }
    big++;
    

    const betAmount = 1;
    let totalWin = 0;
    let balance = 0;
    try {
        if (resData.closeSpinRes)
        {
            if (resData.closeSpinRes.win) {
                totalWin = resData.closeSpinRes.win;
            }
            if (resData.closeSpinRes.platform.player.balance && resData.closeSpinRes.platform.player.balance.gemAmount) {
                balance = resData.closeSpinRes.platform.player.balance.amount;
            }
        } else {
            var tmpStr = '{"status":200,"message":"OK","winType":"","token":"9e35452c3ed54dfcb5b385f15b2c540d","platform":{"game":{"stakeValues":[1,2,3,4,5,6,7,8,9,10],"ratioValues":[0.02,0.05,0.1,0.2,0.4,1,3,4,5,6,7,8,10]},"player":{"uid":57632,"hasGem":0,"balance":{"currency":"TWD","amount":75180,"gemAmount":671}},"backend":"golang"},"engine":{"gameState":[]},"eventName":"closeSpin"}';
            resData.closeSpinRes = JSON.parse(tmpStr);
        }

        const isFree = resData.spinRes.engine.gameState[0].startFreeGame;

        console.log("=============================> big:" + big + " win:" + totalWin);
    
        await Model.create({
            gameCode: gameCode,
            pType: isFree ? 'free' : totalWin ? 'base-win' : 'base-zero',
            type: isFree ? 'free' : 'spin',
            gameDone: 1,
            big,
            small: 1,
            win: totalWin ? totalWin : 0,
            totalWin: totalWin ? totalWin : 0,
            totalBet: betAmount,
            virtualBet: betAmount,
            rtp: totalWin ? totalWin / betAmount * 100 : 0,
            balance: balance,
            pattern: JSON.stringify(resData)
        });
    } catch(e) {
        console.log("error:" + e);
    }
    
    return res.status(200).send({
        result: 'success'
    });
}