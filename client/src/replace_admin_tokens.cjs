const fs = require('fs');
const path = 'd:/e-commerce-microservices-master/client/src/App.jsx';
let content = fs.readFileSync(path, 'utf8');

// The admin components start at "const AdminPage = " and go down to the end of "const AdminChangePasswordPage = ... }"
// Let's find the start index of AdminPage
const startIdx = content.indexOf('const AdminPage =');
// Let's find the end index of AdminChangePasswordPage
const endCompIdx = content.indexOf('const RegisterPage =');

if (startIdx !== -1 && endCompIdx !== -1) {
    let before = content.substring(0, startIdx);
    let adminSection = content.substring(startIdx, endCompIdx);
    let after = content.substring(endCompIdx);
    
    // Replace in adminSection
    adminSection = adminSection.replace(/'auth_token'/g, "'admin_auth_token'");
    // Replace 'username' but be careful not to replace variables named username, only string literals 'username' used in localStorage
    adminSection = adminSection.replace(/'username'/g, "'admin_username'");
    
    fs.writeFileSync(path, before + adminSection + after, 'utf8');
    console.log("Successfully replaced tokens in admin section.");
} else {
    console.log("Could not find start or end index.");
}
