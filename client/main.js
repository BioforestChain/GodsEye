window.onload = function () {
    document.querySelector('#submit').onclick = function () {
        var username = document.querySelector('#username').value;
        var password = document.querySelector('#password').value;
        console.log(username, password);
        if (username === '') {
            alert('用户名不能为空');
            return
        }
        if (password === '') {
            alert('密码不能为空');
            return;
        }
        fetch('/api/login', {
            method: 'post', body: JSON.stringify(
                {
                    username: username,
                    password: password
                }
            )
        }).then(function (res) {
            console.log(res)
        })
    };
};