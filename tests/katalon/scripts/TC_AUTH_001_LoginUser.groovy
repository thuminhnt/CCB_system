import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.testobject.TestObject
import com.kms.katalon.core.testobject.ConditionType

/**
 * TC-AUTH-001 — Đăng nhập user hợp lệ
 * Cách dùng:
 * 1. New Test Case → Script mode → dán toàn bộ file này
 * 2. Không cần Object Repository (dùng CSS selector trực tiếp)
 * 3. Đảm bảo FE http://localhost:5173 và API đang chạy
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

WebUI.setText(byCss('loginAccount', '#loginAccount'), 'user@ccb.vn')
WebUI.setText(byCss('password', '#password'), '123456')

WebUI.click(byCss('submit', 'button[type="submit"]'))
WebUI.delay(3)

String url = WebUI.getUrl()
assert !url.contains('/login') : "Vẫn ở trang login — kiểm tra API/seed: " + url

WebUI.closeBrowser()
