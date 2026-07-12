import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.testobject.ConditionType

/**
 * TC-PORTAL-002 — Khách mở cổng lịch sử /history
 */

String baseUrl = 'http://localhost:5173'

TestObject byCss(String id, String css) {
	TestObject to = new TestObject(id)
	to.addProperty('css', ConditionType.EQUALS, css)
	return to
}

WebUI.openBrowser('')
WebUI.maximizeWindow()
WebUI.navigateToUrl(baseUrl + '/history')
WebUI.waitForPageLoad(30)
WebUI.waitForElementPresent(byCss('root', '#root'), 20)

String body = WebUI.getText(byCss('body', 'body'))
assert body.length() > 20 : 'Trang /history gần như trống'

WebUI.closeBrowser()
