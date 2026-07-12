import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.testobject.ConditionType

/**
 * TC-ADMIN-001 — Login admin rồi mở CMS sự kiện lịch sử
 */

String baseUrl = 'http://localhost:5173'

TestObject byCss(String id, String css) {
	TestObject to = new TestObject(id)
	to.addProperty('css', ConditionType.EQUALS, css)
	return to
}

WebUI.openBrowser('')
WebUI.maximizeWindow()
WebUI.navigateToUrl(baseUrl + '/login')
WebUI.waitForPageLoad(30)

WebUI.setText(byCss('loginAccount', '#loginAccount'), 'admin@ccb.vn')
WebUI.setText(byCss('password', '#password'), '123456')
WebUI.click(byCss('submit', 'button[type="submit"]'))
WebUI.delay(3)

assert !WebUI.getUrl().contains('/login') : 'Login admin thất bại'

WebUI.navigateToUrl(baseUrl + '/admin/historical-events')
WebUI.waitForPageLoad(30)
WebUI.waitForElementPresent(byCss('root', '#root'), 20)
WebUI.delay(2)

String body = WebUI.getText(byCss('body', 'body'))
assert body.length() > 30 : 'CMS historical-events không render'

WebUI.closeBrowser()
