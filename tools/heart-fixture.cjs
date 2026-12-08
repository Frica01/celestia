'use strict';
async function menuControl(page,id,method='click'){
const control=page.locator('#'+id);
if(await page.locator('#menuOpen').count()){
 if(!await page.locator('#settingsMenu').isVisible())await page.locator('#menuOpen').tap();
 if(['motion','cameraMode','environment','response','turnL','turnR','reset'].includes(id)&&!await page.locator('#advancedSettings').isVisible())await page.locator('#advancedToggle').tap();
 await control[method]();
 if(await page.locator('#settingsMenu').isVisible())await page.locator('#menuClose').tap();
}else await control[method]();
}
async function fixedPad(page){if(await page.locator('#joystickMode').count()&&await page.evaluate(()=>window.celestiaState().joystickMode==='floating'))await menuControl(page,'joystickMode','tap')}
module.exports={menuControl,fixedPad};
