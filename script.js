// EmailJS 초기화
(function() {
    emailjs.init("iC2wCOulcHUQiJPWF");
})();

// Teams Webhook URL
const TEAMS_WEBHOOK_URL = "https://default118a6c16ed70441ab2d7c0f6d581b5.54.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/14c0f093086d463c8ff083003b48fee1/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=Hf4alr4EzCzuJp2QN17qkL4x_f7IDdJE4_EdBLVJd0U";

// 제품 캐러셀 스크롤 함수
function scrollCarousel(direction) {
    const grid = document.getElementById('productGrid');
    const cardWidth = 350; // 카드 너비 + 간격
    const scrollAmount = cardWidth * 4; // 4개씩 스크롤
    
    if (direction === 1) {
        grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    } else {
        grid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
}

// 리뷰 무한 루프를 위한 복제
document.addEventListener('DOMContentLoaded', function() {
    const reviewsTrack = document.getElementById('reviewsTrack');
    const reviewCards = reviewsTrack.innerHTML;
    
    // 리뷰 카드를 복제하여 무한 루프 효과
    reviewsTrack.innerHTML = reviewCards + reviewCards + reviewCards;
    
    // 스크롤이 끝나면 처음으로 돌아가기
    reviewsTrack.addEventListener('animationiteration', function() {
        reviewsTrack.style.animation = 'none';
        setTimeout(() => {
            reviewsTrack.style.animation = 'scroll 30s linear infinite';
        }, 10);
    });
});

// 폼 제출 처리
document.getElementById('contactForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // 폼 데이터 수집
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    // 체크박스 확인
    const emailChannel = document.getElementById('channelEmail').checked;
    const teamsChannel = document.getElementById('channelTeams').checked;
    
    // 최소 하나의 채널 선택 확인
    if (!emailChannel && !teamsChannel) {
        showMessage('error', '최소 하나의 전송 채널을 선택해주세요.');
        return;
    }
    
    // 버튼 로딩 상태
    const submitButton = document.querySelector('.submit-button');
    const buttonText = document.querySelector('.button-text');
    const buttonLoading = document.querySelector('.button-loading');
    
    submitButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoading.style.display = 'inline';
    
    let emailSuccess = false;
    let teamsSuccess = false;
    let errors = [];
    
    // 이메일 전송
    if (emailChannel) {
        try {
            const templateParams = {
                from_name: name,
                from_email: email,
                message: message,
                to_name: 'Sweet Dreams Team'
            };
            
            await emailjs.send(
                'service_nd31em5',
                'template_rn6py4u',
                templateParams
            );
            emailSuccess = true;
            console.log('이메일 전송 성공');
        } catch (error) {
            console.error('이메일 전송 실패:', error);
            errors.push('이메일');
        }
    }
    
    // Teams 웹훅 전송
    if (teamsChannel) {
        try {
            const adaptiveCard = {
                type: "message",
                attachments: [
                    {
                        contentType: "application/vnd.microsoft.card.adaptive",
                        content: {
                            type: "AdaptiveCard",
                            version: "1.5",
                            body: [
                                {
                                    type: "TextBlock",
                                    text: "🍪 새로운 문의가 도착했습니다!",
                                    size: "large",
                                    weight: "bolder",
                                    style: "heading",
                                    wrap: true,
                                    color: "accent"
                                },
                                {
                                    type: "FactSet",
                                    facts: [
                                        {
                                            title: "이름:",
                                            value: name
                                        },
                                        {
                                            title: "이메일:",
                                            value: email
                                        },
                                        {
                                            title: "문의 시간:",
                                            value: new Date().toLocaleString('ko-KR')
                                        }
                                    ],
                                    spacing: "medium"
                                },
                                {
                                    type: "TextBlock",
                                    text: "문의 내용",
                                    weight: "bolder",
                                    spacing: "medium",
                                    wrap: true
                                },
                                {
                                    type: "TextBlock",
                                    text: message,
                                    wrap: true,
                                    spacing: "small",
                                    separator: true
                                }
                            ],
                            msteams: {
                                width: "Full"
                            }
                        }
                    }
                ]
            };
            
            const response = await fetch(TEAMS_WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(adaptiveCard)
            });
            
            if (response.ok) {
                teamsSuccess = true;
                console.log('Teams 전송 성공');
            } else {
                throw new Error('Teams 전송 실패');
            }
        } catch (error) {
            console.error('Teams 전송 실패:', error);
            errors.push('Teams');
        }
    }
    
    // 결과 메시지 표시
    submitButton.disabled = false;
    buttonText.style.display = 'inline';
    buttonLoading.style.display = 'none';
    
    if ((emailChannel && emailSuccess) || (teamsChannel && teamsSuccess)) {
        if (errors.length > 0) {
            showMessage('success', `문의가 부분적으로 전송되었습니다. (실패: ${errors.join(', ')})`);
        } else {
            showMessage('success', '문의가 성공적으로 전송되었습니다! 빠른 시일 내에 답변드리겠습니다.');
        }
        
        // 폼 초기화
        document.getElementById('contactForm').reset();
    } else {
        showMessage('error', '문의 전송에 실패했습니다. 다시 시도해주세요.');
    }
});

// 메시지 표시 함수
function showMessage(type, message) {
    const messageDiv = document.getElementById('formMessage');
    messageDiv.className = `form-message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.display = 'block';
    
    // 5초 후 메시지 숨기기
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// 부드러운 스크롤
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 스크롤 애니메이션
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 섹션에 애니메이션 적용
document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
});

// 네비게이션 하이라이트
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.style.opacity = '1';
        if (link.getAttribute('href') === `#${current}`) {
            link.style.opacity = '0.6';
        }
    });
});

// 상품 카드 호버 효과
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

console.log('Sweet Dreams Cookies 웹사이트가 로드되었습니다! 🍪');

// 마우스 스프링클 효과
let lastSprinkleTime = 0;
const sprinkleColors = ['#FF6B9D', '#C44569', '#FFC312', '#EE5A6F', '#4ECDC4', '#95E1D3'];

window.addEventListener('load', function() {
    document.addEventListener('mousemove', function(e) {
        const now = Date.now();
        // 30ms마다 스프링클 생성
        if (now - lastSprinkleTime < 30) return;
        lastSprinkleTime = now;
        
        // 2-3개의 스프링클 생성
        const sprinkleCount = Math.floor(Math.random() * 2) + 2;
        
        for (let i = 0; i < sprinkleCount; i++) {
            const sprinkle = document.createElement('div');
            sprinkle.className = 'sprinkle';
            
            // 랜덤 색상
            const color = sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)];
            sprinkle.style.backgroundColor = color;
            
            // 마우스 위치에서 랜덤하게 배치
            const offsetX = (Math.random() - 0.5) * 30;
            const offsetY = (Math.random() - 0.5) * 30;
            sprinkle.style.left = (e.clientX + offsetX) + 'px';
            sprinkle.style.top = (e.clientY + offsetY) + 'px';
            
            // 랜덤 회전
            const initialRotation = Math.random() * 360;
            sprinkle.style.transform = `rotate(${initialRotation}deg)`;
            
            document.body.appendChild(sprinkle);
            
            // 애니메이션 끝나면 제거
            setTimeout(() => {
                if (sprinkle && sprinkle.parentNode) {
                    sprinkle.remove();
                }
            }, 1000);
        }
    });
    
    console.log('스프링클 효과 활성화! ✨');
});
