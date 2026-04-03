package com.RLLT.app

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Typeface
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas as ComposeCanvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.PageSize
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import androidx.core.content.edit
import androidx.core.graphics.createBitmap
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.airbnb.lottie.LottieProperty
import com.airbnb.lottie.compose.*
import kotlinx.coroutines.delay
import java.io.File
import java.io.FileOutputStream
import java.io.OutputStream
import java.util.Calendar
import kotlin.math.abs

// --- THE 7 THEME COLORS ---
val StickerThemes = listOf(
    Color(0xFF00C0FF), Color(0xFF00A638), Color(0xFF3340CD), Color(0xFFFAFA33),
    Color(0xFFBB43B1), Color(0xFFFE6D01), Color(0xFFFE0005)
)

// --- LOOKUP TABLE ---
val RLLT_LOOKUP_TABLE = listOf(
    // MDL 1
    listOf(1, 1, 1, 30, "1m", 30), listOf(1, 2, 1, 30, "4m", 30), listOf(1, 3, 1, 30, "5m", 30), listOf(1, 4, 1, 30, "12m", 30), listOf(1, 5, 1, 30, "10m", 30),
    listOf(1, 6, 1, 30, "14m", 30), listOf(1, 7, 1, 30, "28m", 30), listOf(1, 8, 1, 30, "30m", 30), listOf(1, 9, 1, 30, "35m", 30), listOf(1, 10, 1, 30, "49m", 30),
    // MDL 2
    listOf(2, 1, 1, 30, "2h.30m", 30), listOf(2, 2, 2, 60, "1h.15m", 30), listOf(2, 3, 3, 90, "50m", 30), listOf(2, 4, 4, 120, "40m", 30), listOf(2, 5, 5, 150, "35m", 30),
    listOf(2, 6, 6, 180, "30m", 30), listOf(2, 7, 7, 210, "28m", 30), listOf(2, 8, 8, 240, "25m", 30), listOf(2, 9, 9, 270, "22m", 30), listOf(2, 10, 10, 300, "20m", 30),
    listOf(2, 11, 11, 330, "18m", 30), listOf(2, 12, 12, 360, "15m", 30),
    // MDL 3
    listOf(3, 1, 1, 40, "1m", 40), listOf(3, 2, 1, 40, "3m", 40), listOf(3, 3, 1, 40, "3m", 40), listOf(3, 4, 1, 40, "10m", 40), listOf(3, 5, 1, 40, "10m", 40),
    listOf(3, 6, 1, 40, "11m", 40), listOf(3, 7, 1, 40, "12m", 40), listOf(3, 8, 1, 40, "20m", 40), listOf(3, 9, 1, 40, "25m", 40), listOf(3, 10, 1, 40, "26m", 40),
    listOf(3, 11, 1, 40, "40m", 40),
    // MDL 4
    listOf(4, 1, 1, 40, "1h.50m", 40), listOf(4, 2, 2, 80, "58m", 40), listOf(4, 3, 3, 120, "40m", 40), listOf(4, 4, 4, 160, "35m", 40), listOf(4, 5, 5, 200, "28m", 40),
    listOf(4, 6, 7, 280, "23m", 40), listOf(4, 7, 9, 360, "18m", 40),
    // MDL 5
    listOf(5, 1, 1, 30, "2h.30m", 30), listOf(5, 2, 2, 60, "1h.15m", 30), listOf(5, 3, 3, 90, "55m", 30), listOf(5, 4, 6, 180, "30m", 30), listOf(5, 5, 12, 360, "20m", 30)

)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                val navController = rememberNavController()
                NavHost(navController = navController, startDestination = "splash") {
                    composable("splash") {
                        PremiumSplashScreen(onFinished = {
                            navController.navigate("main") {
                                popUpTo("splash") { inclusive = true }
                            }
                        })
                    }
                    composable("main") {
                        Surface(modifier = Modifier.fillMaxSize(), color = Color(0xFFF0F2F5)) {
                            StickerGeneratorScreen()
                        }
                    }
                }
            }
        }
    }
}

//splash screen
@Composable
fun PremiumSplashScreen(onFinished: () -> Unit) {

    val composition by rememberLottieComposition(
        LottieCompositionSpec.RawRes(R.raw.splash_anim)
    )

    val progress by animateLottieCompositionAsState(
        composition,
        iterations = 1
    )

    // -------------------------------
    // 🎯 Animation States
    // -------------------------------
    var startLogoAnim by remember { mutableStateOf(false) }
    var moveLogo by remember { mutableStateOf(false) }
    var showText by remember { mutableStateOf(false) }

    // -------------------------------
    // 🔥 Logo Animations
    // -------------------------------
    val logoScale by animateFloatAsState(
        targetValue = if (startLogoAnim) 1f else 0.6f,
        animationSpec = tween(800, easing = FastOutSlowInEasing),
        label = "logoScale"
    )

    val logoAlpha by animateFloatAsState(
        targetValue = if (startLogoAnim) 1f else 0f,
        animationSpec = tween(800),
        label = "logoAlpha"
    )

    val logoOffsetY by animateDpAsState(
        targetValue = if (moveLogo) (-120).dp else 0.dp,
        animationSpec = tween(700, easing = FastOutSlowInEasing),
        label = "logoMove"
    )

    // -------------------------------
    // ✨ Text Fade Animation
    // -------------------------------
    val textAlpha by animateFloatAsState(
        targetValue = if (showText) 1f else 0f,
        animationSpec = tween(800),
        label = "textFade"
    )

    // -------------------------------
    // 🎬 Animation Flow
    // -------------------------------
    LaunchedEffect(Unit) {

        startLogoAnim = true          // Step 1: Logo appears
        delay(1200)

        moveLogo = true               // Step 2: Logo moves up
        delay(700)

        showText = true               // Step 3: Show text
        delay(1200)

        onFinished()                  // Step 4: Navigate
    }

    // -------------------------------
    // 🎨 Lottie Color Fix (White bg)
    // -------------------------------
    val dynamicProperties = rememberLottieDynamicProperties(
        rememberLottieDynamicProperty(
            property = LottieProperty.COLOR,
            value = Color.White.toArgb(),
            keyPath = arrayOf("**", "Fill 1")
        ),
        rememberLottieDynamicProperty(
            property = LottieProperty.COLOR,
            value = Color.White.toArgb(),
            keyPath = arrayOf("**", "Fill")
        )
    )

    // -------------------------------
    // 🧱 UI
    // -------------------------------
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.White),   // ✅ FIXED: White background
        contentAlignment = Alignment.Center
    ) {

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {

            // 🔷 Logo + Lottie Container
            Box(
                modifier = Modifier.size(300.dp),
                contentAlignment = Alignment.Center
            ) {

                if (composition != null) {
                    LottieAnimation(
                        composition = composition,
                        progress = { progress },
                        modifier = Modifier.fillMaxSize(),
                        dynamicProperties = dynamicProperties,
                        contentScale = ContentScale.Fit
                    )
                }

                Image(
                    painter = painterResource(id = R.drawable.rllt_logo),
                    contentDescription = "Logo",
                    modifier = Modifier
                        .size(160.dp)
                        .graphicsLayer {
                            scaleX = logoScale
                            scaleY = logoScale
                            alpha = logoAlpha
                            translationY = logoOffsetY.toPx()
                        }
                )
            }

            // 🔽 TEXT BELOW LOGO (Animated)
            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = "KNOW BE DO",
                fontSize = 36.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF2C3E50),
                modifier = Modifier.graphicsLayer {
                    alpha = textAlpha
                }
            )
        }
    }
}
// HELPER: Calculates day count based on calendar dates (Midnight to Midnight)
fun calculateDateDayCount(startMillis: Long): Int {
    if (startMillis == 0L) return 0

    val startCal = Calendar.getInstance().apply {
        timeInMillis = startMillis
        set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
    }

    val todayCal = Calendar.getInstance().apply {
        set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
    }

    val diffMillis = todayCal.timeInMillis - startCal.timeInMillis
    val daysElapsed = (diffMillis / (24 * 60 * 60 * 1000)).toInt()
    val result = daysElapsed + 1
    return if (result < 0) 0 else result // First day is Day 1, negative values handled as 0
}

@Composable
fun StickerGeneratorScreen() {
    val context = LocalContext.current
    val prefs = context.getSharedPreferences("rllt_prefs", Context.MODE_PRIVATE)

    var selectedIsi by rememberSaveable { mutableStateOf(prefs.getString("selected_isi", "0") ?: "0") }
    var selectedMdl by rememberSaveable { mutableStateOf(prefs.getString("selected_mdl", "1") ?: "1") }
    var selectedFct by rememberSaveable { mutableStateOf(prefs.getString("selected_fct", "1") ?: "1") }
    var selectedNumberAfter by rememberSaveable { mutableStateOf(prefs.getString("selected_number_after", "0") ?: "0") }
    var selectedColor by remember { 
        mutableStateOf(StickerThemes[prefs.getInt("selected_color_index", 0).coerceIn(StickerThemes.indices)]) 
    }

    var isSubmitted by rememberSaveable { mutableStateOf(prefs.getBoolean("is_submitted", false)) }
    var startDateMillis by rememberSaveable { mutableLongStateOf(prefs.getLong("start_date_millis", 0L)) }
    
    // Captured Day Limit from the moment of submission
    var capturedDayLimit by rememberSaveable { mutableIntStateOf(prefs.getInt("captured_day_limit", 30)) }

    // Timer to trigger recomposition every 5 seconds (ensures checks run even if app is left open)
    var tick by remember { mutableLongStateOf(0L) }
    LaunchedEffect(Unit) {
        while(true) {
            delay(5000)
            tick = System.currentTimeMillis()
        }
    }

    // Persist selections to SharedPreferences whenever they change
    LaunchedEffect(selectedIsi, selectedMdl, selectedFct, selectedNumberAfter, selectedColor) {
        prefs.edit {
            putString("selected_isi", selectedIsi)
            putString("selected_mdl", selectedMdl)
            putString("selected_fct", selectedFct)
            putString("selected_number_after", selectedNumberAfter)
            putInt("selected_color_index", StickerThemes.indexOf(selectedColor).coerceAtLeast(0))
        }
    }

    val scrollState = rememberScrollState()

    val fctOptions = remember(selectedMdl) {
        val m = selectedMdl.toIntOrNull() ?: 1
        RLLT_LOOKUP_TABLE.filter { it[0] == m }.map { it[1].toString() }.distinct()
    }

    LaunchedEffect(fctOptions) {
        if (!isSubmitted && selectedFct !in fctOptions) {
            selectedFct = fctOptions.firstOrNull() ?: "1"
        }
    }

    val entry = remember(selectedMdl, selectedFct) {
        val m = selectedMdl.toIntOrNull() ?: 1
        val f = selectedFct.toIntOrNull() ?: 1
        RLLT_LOOKUP_TABLE.find { it[0] == m && it[1] == f }
    }

    val totalPhs = entry?.get(2)?.toString()?.toIntOrNull() ?: 1
    val dayLimit = entry?.get(3)?.toString()?.toIntOrNull() ?: 30
    val artValue = entry?.get(4)?.toString() ?: ""
    val scheduleValue = entry?.get(5)?.toString()?.toIntOrNull() ?: 30

    // Use capturedDayLimit if submitted, otherwise use dynamic dayLimit
    val effectiveDayLimit = if (isSubmitted) capturedDayLimit else dayLimit

    // NEW CALENDAR-BASED DAY CALCULATION
    val currentTrackingDay = remember(isSubmitted, startDateMillis, effectiveDayLimit, tick) {
        if (!isSubmitted) 0 else {
            val day = calculateDateDayCount(startDateMillis)
            if (day > effectiveDayLimit) 0 else day
        }
    }

    // AUTOMATED PHS CALCULATION: (Current Day - 1) / ScheduleValue + 1
    val currentPhs = remember(isSubmitted, currentTrackingDay, scheduleValue, totalPhs) {
        if (!isSubmitted || currentTrackingDay == 0) "1" 
        else {
            val calculatedPhs = ((currentTrackingDay - 1) / scheduleValue) + 1
            calculatedPhs.coerceAtMost(totalPhs).toString()
        }
    }

    // CHECK IF TRACKING PERIOD EXCEEDED IN LAUNCHED EFFECT
    LaunchedEffect(isSubmitted, startDateMillis, capturedDayLimit, tick) {
        if (isSubmitted) {
            val day = calculateDateDayCount(startDateMillis)
            if (day > capturedDayLimit || (startDateMillis != 0L && day == 0)) {
                // RESET STATES
                startDateMillis = 0L
                isSubmitted = false
                capturedDayLimit = 30 // Reset to default
                prefs.edit {
                    putBoolean("is_submitted", false)
                    putLong("start_date_millis", 0L)
                    putInt("captured_day_limit", 30)
                }
            }
        }
    }

    val isFinished = isSubmitted && currentTrackingDay == 0
    val daySuffix = if (currentTrackingDay == 0) "" else " DAY $currentTrackingDay"
    val stickerIdText = "RLLT-MDL$selectedMdl FCT$selectedFct PHS$currentPhs$daySuffix"

    val stickerTaskText = remember(selectedIsi, selectedNumberAfter) {
        val isiPart = if (selectedIsi == "0") "" else "$selectedIsi "
        val base = "${isiPart}DONE 😊 😊 😊 😊 😊 ✅"
        if (selectedNumberAfter == "0") base else "$base$selectedNumberAfter"
    }

    Box(
        modifier = Modifier.fillMaxSize().imePadding().navigationBarsPadding(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier.verticalScroll(scrollState).padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = Color.White), elevation = CardDefaults.cardElevation(8.dp)) {
                Column(modifier = Modifier.padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {

                    // CENTERED HEADER SECTION (CRASH PROOF)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center
                    ) {
                        Box(
                            modifier = Modifier
                                .size(50.dp)
                                .clip(CircleShape)
                                .background(Color.White)
                                .border(0.dp, Color.White, CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            // Using the Foreground part of adaptive icon
                            Image(
                                painter = painterResource(id = R.drawable.rllt_logo),
                                contentDescription = "Logo",
                                modifier = Modifier.fillMaxSize(),
                                contentScale = ContentScale.Fit
                            )
                        }

                        Spacer(modifier = Modifier.width(30.dp))

                        Text(
                            text = "RLLT-DAILY-ISI",
                            fontSize = 19.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color(0xFF2C3E50)
                        )

                        Spacer(modifier = Modifier.width(31.dp))

                        NumberWheelPicker(
                            currentValue = selectedIsi,
                            onValueChange = { selectedIsi = it },
                            numbers = listOf("0", "1", "2", "3", "4", "5"),
                            width = 44.dp
                        )
                    }

                    // STICKER PREVIEW
                    BinaryAlignedSticker(stickerIdText, stickerTaskText, Modifier.fillMaxWidth().height(180.dp).clip(RoundedCornerShape(12.dp)).background(selectedColor))

                    // CONTROL CARD
                    Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = Color(0xFFF8F9FA)), border = BorderStroke(1.dp, Color(0xFFE9ECEF))) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(text = "I AM ABLE AGAIN", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.Gray)
                                NumberWheelPicker(selectedNumberAfter, { selectedNumberAfter = it }, listOf("0", "1", "2", "3", "4", "5"), 44.dp)
                            }

                            Column(modifier = Modifier.fillMaxWidth().border(BorderStroke(1.dp, Color(0xFFCED4DA)), RoundedCornerShape(12.dp)).padding(8.dp).background(Color.White, RoundedCornerShape(12.dp))) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    TableLabel("MDL", Modifier.weight(1f))
                                    TableLabel("FCT", Modifier.weight(1f))
                                    TableLabel("PHS", Modifier.weight(1f))
                                    TableLabel("DAY", Modifier.weight(1f))
                                    TableLabel("Confirm", Modifier.weight(1.5f))
                                }
                                Spacer(modifier = Modifier.height(8.dp))
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                    Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.Center) {
                                        NumberWheelPicker(selectedMdl, { selectedMdl = it }, listOf("1", "2", "3", "4", "5"), 40.dp, !isSubmitted || isFinished)
                                    }
                                    Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.Center) {
                                        NumberWheelPicker(selectedFct, { selectedFct = it }, fctOptions, 40.dp, !isSubmitted || isFinished)
                                    }
                                    TableValue(totalPhs.toString(), Modifier.weight(1f))
                                    TableValue(effectiveDayLimit.toString(), Modifier.weight(1f))
                                    Box(modifier = Modifier.weight(1.5f), contentAlignment = Alignment.Center) {
                                        Button(
                                            onClick = {
                                                if (isFinished) {
                                                    prefs.edit { 
                                                        putBoolean("is_submitted", false)
                                                        putLong("start_date_millis", 0L)
                                                        putInt("captured_day_limit", 30)
                                                    }
                                                    isSubmitted = false; startDateMillis = 0L; capturedDayLimit = 30
                                                } else {
                                                    if (!isSubmitted) {
                                                        val now = System.currentTimeMillis()
                                                        val limitAtSubmission = dayLimit
                                                        prefs.edit { 
                                                            putBoolean("is_submitted", true)
                                                            putLong("start_date_millis", now)
                                                            putInt("captured_day_limit", limitAtSubmission)
                                                        }
                                                        isSubmitted = true; startDateMillis = now; capturedDayLimit = limitAtSubmission
                                                        Toast.makeText(context, "Know Be Do", Toast.LENGTH_LONG).show()
                                                    }
                                                    val bitmap = generateStickerBitmap(stickerIdText, stickerTaskText, selectedColor)
                                                    saveImageToGallery(context, bitmap, showToast = false)
                                                }
                                            },
                                            modifier = Modifier.height(36.dp).fillMaxWidth().padding(horizontal = 4.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = if (isSubmitted && !isFinished) Color(0xFF27AE60) else Color(0xFF3498DB)),
                                            contentPadding = PaddingValues(0.dp),
                                            shape = RoundedCornerShape(8.dp)
                                        ) {
                                            Text(if (isSubmitted && !isFinished) "SUBMITTED" else "SUBMIT", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                            }

                            Text(text = "EACH PHASE IS $scheduleValue DAYS-ART $artValue", modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2C3E50))

                            Box(modifier = Modifier.fillMaxWidth().border(BorderStroke(4.dp, selectedColor), RoundedCornerShape(16.dp)).padding(horizontal = 12.dp, vertical = 10.dp).background(Color.White, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                                Text(text = "I Am Choosing 7TN Truth-GPS", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF2C3E50), maxLines = 1, softWrap = false)
                            }

                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                StickerThemes.forEach { color ->
                                    Box(modifier = Modifier.size(36.dp).clip(CircleShape).background(color).border(if (selectedColor == color) 3.dp else 0.dp, Color.Black, CircleShape).clickable { selectedColor = color })
                                }
                            }

                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Button(onClick = {
                                    if (currentTrackingDay == 0 && !isSubmitted) Toast.makeText(context, "Please select a new MDL/FCT and Submit", Toast.LENGTH_LONG).show()
                                    else saveImageToGallery(context, generateStickerBitmap(stickerIdText, stickerTaskText, selectedColor), true)
                                }, modifier = Modifier.weight(1f).height(56.dp), colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3498DB)), shape = RoundedCornerShape(14.dp)) {
                                    Text("DOWNLOAD", fontWeight = FontWeight.Bold)
                                }
                                Button(onClick = {
                                    if (currentTrackingDay == 0 && !isSubmitted) Toast.makeText(context, "Please select a new MDL/FCT and Submit", Toast.LENGTH_LONG).show()
                                    else captureAndShare(context, stickerIdText, stickerTaskText, selectedColor)
                                }, modifier = Modifier.weight(1f).height(56.dp), colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366)), shape = RoundedCornerShape(14.dp)) {
                                    Text("WHATSAPP", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable fun TableLabel(text: String, modifier: Modifier) = Text(text, modifier, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center, color = Color.Gray)
@Composable fun TableValue(text: String, modifier: Modifier) = Text(text, modifier, fontSize = 14.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center, color = Color(0xFF2C3E50))
@Composable fun NumberWheelPicker(currentValue: String, onValueChange: (String) -> Unit, numbers: List<String>, width: androidx.compose.ui.unit.Dp, enabled: Boolean = true) {
    if (numbers.isEmpty()) return
    val initialPage = remember(numbers) { numbers.indexOf(currentValue).coerceAtLeast(0) }
    val pagerState = rememberPagerState(initialPage = initialPage) { numbers.size }
    LaunchedEffect(pagerState.currentPage, numbers) { if (enabled && pagerState.currentPage < numbers.size) onValueChange(numbers[pagerState.currentPage]) }
    Box(modifier = Modifier.width(width).height(36.dp).background(if (enabled) Color(0xFFF1F3F5) else Color(0xFFE9ECEF), RoundedCornerShape(8.dp)).border(1.dp, Color(0xFFCED4DA), RoundedCornerShape(8.dp)), contentAlignment = Alignment.Center) {
        VerticalPager(state = pagerState, pageSize = PageSize.Fill, modifier = Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally, userScrollEnabled = enabled) { page ->
            val pageOffset = (pagerState.currentPage - page) + pagerState.currentPageOffsetFraction
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(text = if (page < numbers.size) numbers[page] else "", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = if (enabled) Color(0xFF2C3E50) else Color.Gray, modifier = Modifier.graphicsLayer { alpha = 1f - (abs(pageOffset) * 0.8f).coerceAtMost(1f) })
            }
        }
    }
}

@Composable fun BinaryAlignedSticker(idText: String, taskText: String, modifier: Modifier = Modifier) {
    ComposeCanvas(modifier = modifier.fillMaxWidth()) {
        val w = size.width; val h = size.height
        val paint = Paint().apply { color = android.graphics.Color.BLACK; typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD); isAntiAlias = true }
        val paddingX = w * 0.08f; val availW = w * 0.84f
        var idSize = 80f; paint.textSize = idSize; while (paint.measureText(idText) > availW && idSize > 5f) { idSize -= 1f; paint.textSize = idSize }
        var taskSize = 110f; paint.textSize = taskSize; while (paint.measureText(taskText) > availW && taskSize > 5f) { taskSize -= 1f; paint.textSize = taskSize }
        val spacing = 15f; val totalTextH = idSize + taskSize + spacing; val startY = (h - totalTextH) / 2f + idSize
        drawIntoCanvas { canvas ->
            paint.textSize = idSize; canvas.nativeCanvas.drawText(idText, paddingX, startY, paint)
            paint.textSize = taskSize; canvas.nativeCanvas.drawText(taskText, paddingX, startY + taskSize + spacing, paint)
        }
    }
}

fun generateStickerBitmap(idText: String, taskText: String, themeColor: Color): Bitmap {
    val width = 1197; val totalHeight = 497
    val bitmap = createBitmap(width, totalHeight, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap); canvas.drawColor(themeColor.toArgb())
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.BLACK; typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD) }
    val paddingX = width * 0.08f; val availW = width * 0.84f
    var idSize = 120f; paint.textSize = idSize; while (paint.measureText(idText) > availW && idSize > 5f) { idSize -= 2f; paint.textSize = idSize }
    var taskSize = 160f; paint.textSize = taskSize; while (paint.measureText(taskText) > availW && taskSize > 5f) { taskSize -= 2f; paint.textSize = taskSize }
    val spacing = 30f; val totalTextH = idSize + taskSize + spacing; val startY = (totalHeight - totalTextH) / 2f + idSize
    paint.textAlign = Paint.Align.LEFT; paint.textSize = idSize; canvas.drawText(idText, paddingX, startY, paint)
    paint.textSize = taskSize; canvas.drawText(taskText, paddingX, startY + taskSize + spacing, paint)
    return bitmap
}

fun saveImageToGallery(context: Context, bitmap: Bitmap, showToast: Boolean = true) {
    val filename = "RLLT_Sticker_${System.currentTimeMillis()}.png"; var fos: OutputStream? = null
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        context.contentResolver?.also { resolver ->
            val contentValues = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, filename)
                put(MediaStore.MediaColumns.MIME_TYPE, "image/png")
                put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/RLLT_Stickers")
            }
            val imageUri: Uri? = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, contentValues)
            fos = imageUri?.let { resolver.openOutputStream(it) }
        }
    } else {
        val imagesDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES).toString()
        val image = File(imagesDir, filename); fos = FileOutputStream(image)
        MediaScannerConnection.scanFile(context, arrayOf(image.toString()), null, null)
    }
    fos?.use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it); if (showToast) Toast.makeText(context, "Saved to Gallery", Toast.LENGTH_SHORT).show() }
}

fun captureAndShare(context: Context, idText: String, taskText: String, themeColor: Color) {
    val bitmap = generateStickerBitmap(idText, taskText, themeColor)
    try {
        val cachePath = File(context.cacheDir, "images"); cachePath.mkdirs()
        val file = File(cachePath, "sticker.png"); FileOutputStream(file).use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.provider", file)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "image/png"; putExtra(Intent.EXTRA_STREAM, uri); addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); setPackage("com.whatsapp")
        }
        context.startActivity(Intent.createChooser(intent, "Share via WhatsApp"))
    } catch (e: Exception) { e.printStackTrace() }
}
